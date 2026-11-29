/**
 * @jest-environment jsdom
 * @jest-environment-options {"url":"https://hivehq.nz/"}
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { usePathname, useSearchParams } from 'next/navigation';
import WebsiteAdvertising from '@/app/components/WebsiteAdvertising';

jest.mock('next/navigation', () => ({ usePathname: jest.fn(), useSearchParams: jest.fn() }));

beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
    window.gtag = jest.fn();
    delete window.fbq;
    document.querySelectorAll('script[src*="fbevents.js"]').forEach(script => script.remove());
    usePathname.mockReturnValue('/');
    useSearchParams.mockReturnValue(new URLSearchParams());
});

it('sends one page view per public route only after opt-in and honors withdrawal', () => {
    const { rerender } = render(<WebsiteAdvertising />);
    expect(window.gtag).not.toHaveBeenCalled();
    expect(window.fbq).toBeUndefined();
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    expect(window.fbq).toBeUndefined();
    fireEvent.click(screen.getByRole('button', { name: 'Advertising cookie settings' }));
    fireEvent.click(screen.getByRole('button', { name: 'Allow advertising' }));
    expect(window.fbq.queue).toContainEqual(['init', '1152306297519531']);
    expect(window.fbq.queue).toContainEqual(['trackSingle', '1152306297519531', 'PageView']);
    expect(window.gtag).toHaveBeenCalledWith('config', 'AW-18191951847', { send_page_view: false });
    function navigate(path) {
        window.history.replaceState(null, '', path);
        usePathname.mockReturnValue(window.location.pathname);
        useSearchParams.mockReturnValue(new URLSearchParams(window.location.search));
        rerender(<WebsiteAdvertising />);
    }
    navigate('/events');
    navigate('/events?utm_source=test');
    navigate('/events?email=private');
    navigate('/platform');
    expect(screen.queryByRole('button')).toBeNull();
    const views = () => window.gtag.mock.calls.filter(([command]) => command === 'event');
    expect(views().map(call => call[2])).toEqual([
        { send_to: 'AW-18191951847', page_location: 'https://hivehq.nz/' },
        { send_to: 'AW-18191951847', page_location: 'https://hivehq.nz/events' }
    ]);
    expect(window.fbq.queue.filter(([command]) => command === 'trackSingle')).toHaveLength(2);
    navigate('/');
    fireEvent.click(screen.getByRole('button', { name: 'Advertising cookie settings' }));
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    expect(window.fbq.queue.at(-1)).toEqual(['consent', 'revoke']);
    navigate('/bookings');
    expect(views()).toHaveLength(3);
});

it('keeps providers off on a direct private visit even with a saved opt-in', () => {
    localStorage.setItem('hive.advertising-consent.v1', 'allow');
    usePathname.mockReturnValue('/touchscreen');
    window.history.replaceState(null, '', '/touchscreen');
    render(<WebsiteAdvertising />);
    expect(window.fbq).toBeUndefined();
    expect(window.gtag).not.toHaveBeenCalled();
});
