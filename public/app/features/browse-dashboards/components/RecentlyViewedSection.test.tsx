import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { RecentlyViewedSection } from './RecentlyViewedSection';
import { DashboardViewItem } from '../types';

const mockDashboards: DashboardViewItem[] = [
  {
    uid: 'dashboard-1',
    title: 'Test Dashboard 1',
    url: '/d/dashboard-1',
    tags: [],
    isStarred: false,
  },
  {
    uid: 'dashboard-2',
    title: 'Test Dashboard 2',
    url: '/d/dashboard-2',
    tags: [],
    isStarred: false,
  },
];

jest.mock('./DashboardCard', () => ({
  DashboardCard: ({ dashboard, onClick }: { dashboard: DashboardViewItem; onClick: () => void }) => (
    <div data-testid={`dashboard-card-${dashboard.uid}`} onClick={onClick}>
      {dashboard.title}
    </div>
  ),
}));

describe('RecentlyViewedSection', () => {
  it('renders the section with dashboards when expanded', () => {
    render(<RecentlyViewedSection dashboards={mockDashboards} />);
    
    expect(screen.getByText('Recently viewed')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-card-dashboard-1')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-card-dashboard-2')).toBeInTheDocument();
  });

  it('does not render when dashboards array is empty', () => {
    const { container } = render(<RecentlyViewedSection dashboards={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('does not render when dashboards is undefined', () => {
    const { container } = render(<RecentlyViewedSection dashboards={undefined as any} />);
    expect(container.firstChild).toBeNull();
  });

  it('toggles expansion when title is clicked', () => {
    render(<RecentlyViewedSection dashboards={mockDashboards} />);
    
    const title = screen.getByText('Recently viewed');
    
    // Initially expanded - dashboards should be visible
    expect(screen.getByTestId('dashboard-card-dashboard-1')).toBeInTheDocument();
    
    // Click title to collapse
    fireEvent.click(title);
    
    // Dashboards should be hidden
    expect(screen.queryByTestId('dashboard-card-dashboard-1')).not.toBeInTheDocument();
    
    // Click title again to expand
    fireEvent.click(title);
    
    // Dashboards should be visible again
    expect(screen.getByTestId('dashboard-card-dashboard-1')).toBeInTheDocument();
  });

  it('toggles expansion when carrot icon is clicked', () => {
    render(<RecentlyViewedSection dashboards={mockDashboards} />);
    
    const icon = screen.getByRole('button');
    
    // Initially expanded - dashboards should be visible
    expect(screen.getByTestId('dashboard-card-dashboard-1')).toBeInTheDocument();
    
    // Click icon to collapse
    fireEvent.click(icon);
    
    // Dashboards should be hidden
    expect(screen.queryByTestId('dashboard-card-dashboard-1')).not.toBeInTheDocument();
    
    // Click icon again to expand
    fireEvent.click(icon);
    
    // Dashboards should be visible again
    expect(screen.getByTestId('dashboard-card-dashboard-1')).toBeInTheDocument();
  });

  it('calls onDashboardClick when a dashboard card is clicked', () => {
    const mockOnDashboardClick = jest.fn();
    render(
      <RecentlyViewedSection
        dashboards={mockDashboards}
        onDashboardClick={mockOnDashboardClick}
      />
    );
    
    const dashboardCard = screen.getByTestId('dashboard-card-dashboard-1');
    fireEvent.click(dashboardCard);
    
    expect(mockOnDashboardClick).toHaveBeenCalledWith(mockDashboards[0]);
  });

  it('shows correct icon based on expansion state', () => {
    render(<RecentlyViewedSection dashboards={mockDashboards} />);
    
    const button = screen.getByRole('button');
    
    // Initially expanded - should show down arrow
    expect(button.querySelector('[data-testid="Icon"]')).toHaveAttribute('name', 'angle-down');
    
    // Click to collapse
    fireEvent.click(button);
    
    // Should show right arrow when collapsed
    expect(button.querySelector('[data-testid="Icon"]')).toHaveAttribute('name', 'angle-right');
  });
});
