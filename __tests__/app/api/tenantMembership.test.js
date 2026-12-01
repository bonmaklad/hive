import { POST } from '@/app/api/admin/tenants/[id]/membership/route';
import { requireAdmin } from '@/app/api/_lib/adminGuard';
import { cancelStripeSubscription } from '@/app/api/_lib/stripe';
import { releaseTenantWorkspaceAllocations } from '@/app/api/_lib/workUnitAllocation';

jest.mock('@/app/api/_lib/adminGuard', () => ({ requireAdmin: jest.fn() }));
jest.mock('@/app/api/_lib/stripe', () => ({ cancelStripeSubscription: jest.fn() }));
jest.mock('@/app/api/_lib/workUnitAllocation', () => ({ releaseTenantWorkspaceAllocations: jest.fn() }));

function mockMembership(stripeSubscriptionId) {
    const ownerQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: { tenant_id: 'tenant-1', user_id: 'owner-1' } })
    };
    const membershipQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: { id: 'membership-1', stripe_subscription_id: stripeSubscriptionId } }),
        update: jest.fn().mockReturnThis()
    };
    const tables = { tenant_users: ownerQuery, memberships: membershipQuery };
    requireAdmin.mockResolvedValue({ ok: true, admin: { from: table => tables[table] } });
    return membershipQuery.update;
}

function saveMembership(payload) {
    const request = new Request('http://localhost/api/admin/tenants/tenant-1/membership', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner_id: 'owner-1', plan: 'premium', next_invoice_day: 1, ...payload })
    });
    return POST(request, { params: { id: 'tenant-1' } });
}

test.each([
    ['invoice', null],
    ['automatic card', 'sub_test']
])('preserves paid-in-advance terms when switching from %s', async (_previousTerms, stripeSubscriptionId) => {
    const update = mockMembership(stripeSubscriptionId);
    const response = await saveMembership({
        status: 'live',
        payment_terms: 'advanced',
        paid_till: '2027-03-31',
        monthly_amount_cents: 86667
    });

    expect(response.status).toBe(200);
    expect(update).toHaveBeenCalledWith(expect.objectContaining({
        payment_terms: 'advanced',
        paid_till: '2027-03-31',
        stripe_subscription_id: null,
        monthly_amount_cents: 86667
    }));
    if (stripeSubscriptionId) {
        expect(cancelStripeSubscription).toHaveBeenCalledWith(stripeSubscriptionId);
    } else {
        expect(cancelStripeSubscription).not.toHaveBeenCalled();
    }
});

test('cancelling a membership still forces invoice terms and stops the subscription', async () => {
    const update = mockMembership('sub_test');
    const response = await saveMembership({ status: 'cancelled', payment_terms: 'auto_card' });

    expect(response.status).toBe(200);
    expect(update).toHaveBeenCalledWith(expect.objectContaining({
        status: 'cancelled',
        payment_terms: 'invoice',
        stripe_subscription_id: null
    }));
    expect(cancelStripeSubscription).toHaveBeenCalledWith('sub_test');
});
