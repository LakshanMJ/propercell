
import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Divider,
    Grid,
    Group,
    Loader,
    Modal,
    Paper,
    Stack,
    Table,
    Text,
    TextInput,
    Textarea,
} from '@mantine/core';
import {
    IconDownload,
    IconInfoCircle,
} from '@tabler/icons-react';

import {
    getSaleById,
    downloadSaleInvoice,
    type Sale,
} from '../../api/sales';

interface ViewSaleModalProps {
    opened: boolean;
    onClose: () => void;
    saleId: number | null;
}

const formatCurrency = (value: number) =>
    `LKR ${value.toLocaleString('en-LK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const paymentMethodLabels: Record<string, string> = {
    CASH: 'Cash',
    CARD: 'Card',
    BANK_TRANSFER: 'Bank Transfer',
};

const paymentStatusLabels: Record<string, string> = {
    PAID: 'Fully Paid',
    PARTIALLY_PAID: 'Partially Paid',
    UNPAID: 'Payment Outstanding',
};

const paymentStatusColors: Record<string, string> = {
    PAID: 'green',
    PARTIALLY_PAID: 'orange',
    UNPAID: 'red',
};

const formatDate = (value: string) => {
    if (!value) return '—';

    return new Date(value).toLocaleString();
};

export default function ViewSaleModal({
    opened,
    onClose,
    saleId,
}: ViewSaleModalProps) {
    const [sale, setSale] = useState<Sale | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        if (!opened || saleId === null) return;

        let active = true;

        const loadSale = async () => {
            setLoading(true);
            setError(null);
            setSale(null);

            try {
                const data = await getSaleById(saleId);

                if (active) {
                    setSale(data);
                }
            } catch (err) {
                console.error('Failed to load sale details:', err);

                if (active) {
                    setError('Unable to load sale details. Please try again.');
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadSale();

        return () => {
            active = false;
        };
    }, [opened, saleId]);

    const handleDownloadInvoice = async () => {
        if (!sale) return;

        setDownloading(true);

        try {
            const blob = await downloadSaleInvoice(sale.id);

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');

            link.href = url;
            link.download = `invoice-${sale.invoiceNumber}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Failed to download invoice:', err);
            setError('Unable to download invoice. Please try again.');
        } finally {
            setDownloading(false);
        }
    };

    const handleClose = () => {
        setSale(null);
        setError(null);
        onClose();
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title={
                <Text fw={600} size="lg">
                    Sale Details
                </Text>
            }
            size="1100px"
            centered
            padding="md"
            radius="md"
            styles={{
                content: {
                    height: '85vh',
                    maxHeight: '900px',
                    display: 'flex',
                    flexDirection: 'column',
                },
                body: {
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                },
            }}
        >
            {loading ? (
                <Stack align="center" justify="center" py="xl">
                    <Loader color="blue" />
                    <Text size="sm" c="dimmed">
                        Loading sale details...
                    </Text>
                </Stack>
            ) : error ? (
                <Alert color="red" title="Sale details error">
                    {error}
                </Alert>
            ) : sale ? (
                <Stack gap="sm">
                    {/* CUSTOMER AND SALE INFORMATION */}
                    <Grid style={{ gap: 'var(--mantine-spacing-sm)' }}>
                        <Grid.Col span={{ base: 12, md: 7 }}>
                            <Paper withBorder p="sm" radius="md">
                                <Text fw={600} size="sm" mb="sm">
                                    Customer Details
                                </Text>

                                <Stack gap="sm">
                                    <TextInput
                                        label="Customer Name"
                                        size="sm"
                                        value={sale.customerName || 'Walk-in Customer'}
                                        readOnly
                                    />

                                    <Grid style={{ gap: 'var(--mantine-spacing-sm)' }}>
                                        <Grid.Col span={6}>
                                            <TextInput
                                                label="Phone"
                                                size="sm"
                                                value={sale.customerPhone || '—'}
                                                readOnly
                                            />
                                        </Grid.Col>

                                        <Grid.Col span={6}>
                                            <TextInput
                                                label="Email"
                                                size="sm"
                                                value={sale.customerEmail || '—'}
                                                readOnly
                                            />
                                        </Grid.Col>
                                    </Grid>
                                </Stack>
                            </Paper>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, md: 5 }}>
                            <Paper withBorder p="sm" radius="md">
                                <Text fw={600} size="sm" mb="sm">
                                    Sale Information
                                </Text>

                                <Stack gap="sm">
                                    <TextInput
                                        label="Invoice Number"
                                        size="sm"
                                        value={sale.invoiceNumber}
                                        readOnly
                                    />

                                    <TextInput
                                        label="Warehouse"
                                        size="sm"
                                        value={sale.warehouseName}
                                        readOnly
                                    />

                                    <TextInput
                                        label="Sale Date"
                                        size="sm"
                                        value={formatDate(sale.saleDate)}
                                        readOnly
                                    />

                                    <Text size="xs" c="dimmed">
                                        Created by: {sale.createdByName}
                                    </Text>
                                </Stack>
                            </Paper>
                        </Grid.Col>
                    </Grid>

                    {/* INVOICE ITEMS */}
                    <Paper withBorder p="sm" radius="md">
                        <Group justify="space-between" mb="sm">
                            <Text fw={600} size="sm">
                                Invoice Items
                            </Text>

                            <Badge variant="light" color="blue">
                                {sale.items.length} products
                            </Badge>
                        </Group>

                        <Table.ScrollContainer minWidth={650}>
                            <Table
                                verticalSpacing="sm"
                                horizontalSpacing="sm"
                            >
                                <Table.Thead>
                                    <Table.Tr>
                                        <Table.Th>Product</Table.Th>
                                        <Table.Th style={{ textAlign: 'right' }}>
                                            Quantity
                                        </Table.Th>
                                        <Table.Th style={{ textAlign: 'right' }}>
                                            Unit Price
                                        </Table.Th>
                                        <Table.Th style={{ textAlign: 'right' }}>
                                            Total
                                        </Table.Th>
                                        <Table.Th>Price</Table.Th>
                                    </Table.Tr>
                                </Table.Thead>

                                <Table.Tbody>
                                    {sale.items.map((item) => (
                                        <Table.Tr key={item.id}>
                                            <Table.Td>
                                                <Text size="sm" fw={500}>
                                                    {item.productName}
                                                </Text>
                                            </Table.Td>

                                            <Table.Td style={{ textAlign: 'right' }}>
                                                {item.quantity}
                                            </Table.Td>

                                            <Table.Td style={{ textAlign: 'right' }}>
                                                {formatCurrency(item.unitSellingPrice)}
                                            </Table.Td>

                                            <Table.Td style={{ textAlign: 'right' }}>
                                                <Text size="sm" fw={600}>
                                                    {formatCurrency(item.lineTotal)}
                                                </Text>
                                            </Table.Td>

                                            <Table.Td>
                                                {item.priceOverridden ? (
                                                    <Badge color="orange" variant="light">
                                                        Overridden
                                                    </Badge>
                                                ) : (
                                                    <Badge color="green" variant="light">
                                                        FIFO Price
                                                    </Badge>
                                                )}
                                            </Table.Td>
                                        </Table.Tr>
                                    ))}
                                </Table.Tbody>
                            </Table>
                        </Table.ScrollContainer>
                    </Paper>

                    {/* PAYMENT AND INVOICE SUMMARY */}
                    <Grid style={{ gap: 'var(--mantine-spacing-sm)' }}>
                        <Grid.Col span={{ base: 12, md: 7 }}>
                            <Paper withBorder p="sm" radius="md" h="100%">
                                <Text fw={600} size="sm" mb="sm">
                                    Payment Details
                                </Text>

                                <Grid style={{ gap: 'var(--mantine-spacing-sm)' }}>
                                    <Grid.Col span={6}>
                                        <TextInput
                                            label="Payment Method"
                                            size="sm"
                                            value={paymentMethodLabels[sale.paymentMethod] || sale.paymentMethod}
                                            readOnly
                                        />
                                    </Grid.Col>

                                    <Grid.Col span={6}>
                                        <TextInput
                                            label="Payment Status"
                                            size="sm"
                                            value={paymentStatusLabels[sale.paymentStatus] || sale.paymentStatus}
                                            readOnly
                                        />
                                    </Grid.Col>

                                    <Grid.Col span={6}>
                                        <TextInput
                                            label="Amount Paid"
                                            size="sm"
                                            value={formatCurrency(sale.amountPaid)}
                                            readOnly
                                        />
                                    </Grid.Col>

                                    <Grid.Col span={6}>
                                        <TextInput
                                            label="Outstanding Balance"
                                            size="sm"
                                            value={formatCurrency(sale.balance)}
                                            readOnly
                                        />
                                    </Grid.Col>
                                </Grid>

                                <Textarea
                                    label="Notes"
                                    size="sm"
                                    mt="sm"
                                    autosize
                                    minRows={2}
                                    maxRows={3}
                                    value={sale.notes || 'No notes'}
                                    readOnly
                                />
                            </Paper>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, md: 5 }}>
                            <Paper withBorder p="sm" radius="md" h="100%">
                                <Stack gap="sm">
                                    <Text fw={600} size="sm">
                                        Invoice Summary
                                    </Text>

                                    <Group justify="space-between">
                                        <Text size="sm" c="dimmed">
                                            Subtotal
                                        </Text>
                                        <Text size="sm" fw={500}>
                                            {formatCurrency(sale.subtotal)}
                                        </Text>
                                    </Group>

                                    <Group justify="space-between">
                                        <Text size="sm" c="dimmed">
                                            Discount
                                        </Text>
                                        <Text size="sm" fw={500}>
                                            - {formatCurrency(sale.discount)}
                                        </Text>
                                    </Group>

                                    <Divider />

                                    <Group justify="space-between">
                                        <Text fw={600}>Grand Total</Text>
                                        <Text fw={700} size="lg" c="blue">
                                            {formatCurrency(sale.grandTotal)}
                                        </Text>
                                    </Group>

                                    <Group justify="space-between">
                                        <Text size="sm" c="dimmed">
                                            Amount Paid
                                        </Text>
                                        <Text size="sm" fw={500}>
                                            {formatCurrency(sale.amountPaid)}
                                        </Text>
                                    </Group>

                                    <Group justify="space-between">
                                        <Text size="sm" c="dimmed">
                                            Outstanding Balance
                                        </Text>
                                        <Text
                                            size="sm"
                                            fw={600}
                                            c={sale.balance > 0 ? 'orange' : 'green'}
                                        >
                                            {formatCurrency(sale.balance)}
                                        </Text>
                                    </Group>

                                    <Divider />

                                    <Badge
                                        color={paymentStatusColors[sale.paymentStatus] || 'gray'}
                                        variant="light"
                                        size="lg"
                                        fullWidth
                                    >
                                        {paymentStatusLabels[sale.paymentStatus] || sale.paymentStatus}
                                    </Badge>
                                </Stack>
                            </Paper>
                        </Grid.Col>
                    </Grid>

                    {/* FOOTER */}
                    <Divider />

                    <Group justify="space-between">
                        <Text size="xs" c="dimmed">
                            All amounts are in LKR.
                        </Text>

                        <Group>
                            <Button
                                variant="default"
                                onClick={handleClose}
                            >
                                Close
                            </Button>

                            <Button
                                color="blue"
                                leftSection={<IconDownload size={16} />}
                                onClick={handleDownloadInvoice}
                                loading={downloading}
                            >
                                Download Invoice
                            </Button>
                        </Group>
                    </Group>
                </Stack>
            ) : (
                <Alert color="blue" icon={<IconInfoCircle size={16} />}>
                    Select a sale to view its details.
                </Alert>
            )}
        </Modal>
    );
}
