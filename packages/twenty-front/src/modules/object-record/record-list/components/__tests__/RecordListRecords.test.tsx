import { render, screen } from '@testing-library/react';
import { type ReactNode } from 'react';
import { mockAllIsIntersecting } from 'react-intersection-observer/test-utils';

import { RecordListRecords } from '@/object-record/record-list/components/RecordListRecords';

jest.mock(
  '@/object-record/record-drag/components/RecordDragEndDropZone',
  () => ({
    RecordDragEndDropZone: ({ children }: { children: ReactNode }) => children,
  }),
);

jest.mock(
  '@/object-record/record-list/components/RecordListDraggableRow',
  () => ({
    RecordListDraggableRow: ({ recordId }: { recordId: string }) => (
      <div>{recordId}</div>
    ),
  }),
);

jest.mock('@/object-record/record-list/components/RecordListAddNew', () => ({
  RecordListAddNew: () => <button>Add new</button>,
}));

describe('RecordListRecords', () => {
  const firstRecord = { id: 'record-1', __typename: 'Task' };
  const nextRecord = { id: 'record-2', __typename: 'Task' };

  it('keeps the add row mounted while scrolling loads the next page', () => {
    const fetchMoreRecords = jest.fn();
    const firstPageProps = {
      records: [firstRecord],
      hasNextPage: true,
      loading: false,
      fetchMoreRecords,
    };
    const { rerender } = render(<RecordListRecords {...firstPageProps} />);
    const addRow = screen.getByRole('button', { name: 'Add new' });

    mockAllIsIntersecting(true);
    expect(fetchMoreRecords).toHaveBeenCalledTimes(1);

    rerender(<RecordListRecords {...firstPageProps} loading />);

    expect(screen.getByRole('button', { name: 'Add new' })).toBe(addRow);

    rerender(
      <RecordListRecords
        {...firstPageProps}
        records={[firstRecord, nextRecord]}
        hasNextPage={false}
      />,
    );

    expect(screen.getByText(nextRecord.id)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add new' })).toBe(addRow);
  });

  it('shows the add row once the initial load of an empty group completes', () => {
    const emptyGroupProps = {
      records: [],
      hasNextPage: false,
      fetchMoreRecords: jest.fn(),
    };
    const { rerender } = render(
      <RecordListRecords {...emptyGroupProps} loading />,
    );

    expect(
      screen.queryByRole('button', { name: 'Add new' }),
    ).not.toBeInTheDocument();

    rerender(<RecordListRecords {...emptyGroupProps} loading={false} />);

    expect(screen.getByRole('button', { name: 'Add new' })).toBeInTheDocument();
  });
});
