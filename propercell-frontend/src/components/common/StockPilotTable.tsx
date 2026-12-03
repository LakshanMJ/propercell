
  import { useMemo, useState } from 'react';
  import {
    Table,
    Text,
    TextInput,
    Group,
    UnstyledButton,
    Center,
  } from '@mantine/core';

  import {
    IconSearch,
    IconArrowsSort,
    IconChevronUp,
    IconChevronDown,
  } from '@tabler/icons-react';

  import type { ReactNode } from 'react';

  export interface StockPilotColumn<T> {
    key: keyof T;
    label: string;
    render?: (row: T) => ReactNode;
    align?: 'left' | 'center' | 'right';
    sortable?: boolean;
    searchable?: boolean;
    sortAccessor?: (row: T) => string | number | null;
    searchAccessor?: (row: T) => string | number | null;
  }

  interface StockPilotTableProps<T> {
    columns: StockPilotColumn<T>[];
    data: T[];
    rowKey: keyof T;
    minWidth?: number;
    enableSearch?: boolean;
    enableSorting?: boolean;
  }

  export default function StockPilotTable<T>({
    columns,
    data,
    rowKey,
    minWidth = 750,
    enableSearch = true,
    enableSorting = true,
  }: StockPilotTableProps<T>) {
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState<keyof T | null>(null);
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

    const handleSort = (key: keyof T) => {
      if (sortBy === key) {
        setSortDirection((current) =>
          current === 'asc' ? 'desc' : 'asc'
        );
      } else {
        setSortBy(key);
        setSortDirection('asc');
      }
    };

    const filteredAndSortedData = useMemo(() => {
      let result = [...data];

      if (search.trim()) {
        const searchTerm = search.toLowerCase();

        result = result.filter((row) =>
          columns.some((column) => {
            if (column.searchable === false) return false;

            const value = column.searchAccessor
              ? column.searchAccessor(row)
              : row[column.key];

            return String(value ?? '')
              .toLowerCase()
              .includes(searchTerm);
          })
        );
      }

      if (sortBy !== null) {
        const column = columns.find((item) => item.key === sortBy);

        result.sort((a, b) => {
          const aValue = column?.sortAccessor
            ? column.sortAccessor(a)
            : a[sortBy];

          const bValue = column?.sortAccessor
            ? column.sortAccessor(b)
            : b[sortBy];

          let comparison = 0;

          if (aValue == null && bValue == null) comparison = 0;
          else if (aValue == null) comparison = -1;
          else if (bValue == null) comparison = 1;
          else if (
            typeof aValue === 'number' &&
            typeof bValue === 'number'
          ) {
            comparison = aValue - bValue;
          } else {
            comparison = String(aValue).localeCompare(
              String(bValue),
              undefined,
              { numeric: true, sensitivity: 'base' }
            );
          }

          return sortDirection === 'asc'
            ? comparison
            : -comparison;
        });
      }

      return result;
    }, [data, columns, search, sortBy, sortDirection]);

    const SortIcon = ({ columnKey }: { columnKey: keyof T }) => {
      if (sortBy !== columnKey) {
        return <IconArrowsSort size={14} />;
      }

      return sortDirection === 'asc'
        ? <IconChevronUp size={14} />
        : <IconChevronDown size={14} />;
    };

    return (
      <>
        {enableSearch && (
          <TextInput
            placeholder="Search by any field..."
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            w={300}
            mb="md"
          />
        )}

        <Table.ScrollContainer minWidth={minWidth}>
          <Table verticalSpacing="md" highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                {columns.map((column) => (
                  <Table.Th
                    key={String(column.key)}
                    ta={column.align}
                  >
                    {!enableSorting || column.sortable === false ? (
                      column.label
                    ) : (
                      <UnstyledButton onClick={() => handleSort(column.key)}>
                        <Group gap={6} wrap="nowrap">
                          <Text size="sm" fw={600}>
                            {column.label}
                          </Text>

                          <Center>
                            <SortIcon columnKey={column.key} />
                          </Center>
                        </Group>
                      </UnstyledButton>
                    )}
                  </Table.Th>
                ))}
              </Table.Tr>
            </Table.Thead>

            <Table.Tbody>
              {filteredAndSortedData.length > 0 ? (
                filteredAndSortedData.map((row) => (
                  <Table.Tr key={String(row[rowKey])}>
                    {columns.map((column) => (
                      <Table.Td
                        key={String(column.key)}
                        ta={column.align}
                      >
                        {column.render
                          ? column.render(row)
                          : String(row[column.key] ?? '')}
                      </Table.Td>
                    ))}
                  </Table.Tr>
                ))
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={columns.length}>
                    <Text c="dimmed" ta="center" py="lg">
                      No records found.
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </>
    );
  }
