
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
    Text,
    Textarea,
    Title,
} from '@mantine/core';
import {
    IconCheck,
    IconDownload,
    IconX,
} from '@tabler/icons-react';
import {
    approvePurchaseOrder,
    downloadPurchaseOrderPdf,
    getPurchaseOrderById,
    rejectPurchaseOrder,
    type PurchaseOrder,
    type PurchaseOrderStatus,
} from '../../api/purchaseOrderService';

interface ViewPurchaseOrderModalProps {
    opened: boolean;
    onClose: () => void;
    purchaseOrderId: number | null;
    canReview: boolean;
    canDownloadPdf: boolean;
    onUpdated: () => void;
}

const statusColors: Record<PurchaseOrderStatus, string> = {
    PENDING_APPROVAL: 'yellow',
    APPROVED: 'green',
    REJECTED: 'red',
    ISSUED: 'blue',
    PARTIALLY_RECEIVED: 'orange',
    FULLY_RECEIVED: 'green',
    CANCELLED: 'gray',
};

const formatDate = (value: string | null) => {
    if (!value) return '-';

    return new Date(value).toLocaleString();
};

const formatAmount = (value: number | null) => {
    if (value === null) return '-';

    return value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

const getErrorMessage = (error: unknown): string => {
    const apiError = error as {
        response?: {
            data?: {
                message?: string;
            };
        };
        message?: string;
    };

    return (
        apiError.response?.data?.message ||
        apiError.message ||
        'Something went wrong. Please try again.'
    );
};

export default function ViewPurchaseOrderModal({
    opened,
    onClose,
    purchaseOrderId,
    canReview,
    canDownloadPdf,
    onUpdated,
}: ViewPurchaseOrderModalProps) {
    const [purchaseOrder, setPurchaseOrder] =
        useState<PurchaseOrder | null>(null);

    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [downloading, setDownloading] = useState(false);

    const [rejectionMode, setRejectionMode] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!opened || purchaseOrderId === null) {
            return;
        }

        let cancelled = false;

        const loadPurchaseOrder = async () => {
            setLoading(true);
            setError(null);
            setPurchaseOrder(null);
            setRejectionMode(false);
            setRejectionReason('');

            try {
                const data = await getPurchaseOrderById(purchaseOrderId);

                if (!cancelled) {
                    setPurchaseOrder(data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(getErrorMessage(err));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadPurchaseOrder();

        return () => {
            cancelled = true;
        };
    }, [opened, purchaseOrderId]);

    const handleApprove = async () => {
        if (!purchaseOrder) return;

        const confirmed = window.confirm(
            `Approve purchase order ${purchaseOrder.poNumber}?`
        );

        if (!confirmed) return;

        setProcessing(true);
        setError(null);

        try {
            const updated = await approvePurchaseOrder(purchaseOrder.id);
            setPurchaseOrder(updated);
            onUpdated();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setProcessing(false);
        }
    };

    const handleReject = async () => {
        if (!purchaseOrder) return;

        const reason = rejectionReason.trim();

        if (!reason) {
            setError('A rejection reason is required.');
            return;
        }

        setProcessing(true);
        setError(null);

        try {
            const updated = await rejectPurchaseOrder(
                purchaseOrder.id,
                { reason }
            );

            setPurchaseOrder(updated);
            setRejectionMode(false);
            setRejectionReason('');
            onUpdated();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setProcessing(false);
        }
    };

    const handleDownloadPdf = async () => {
        if (!purchaseOrder) return;

        setDownloading(true);
        setError(null);

        try {
            const blob = await downloadPurchaseOrderPdf(purchaseOrder.id);
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = `${purchaseOrder.poNumber}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setDownloading(false);
        }
    };

    const isPending =
        purchaseOrder?.status === 'PENDING_APPROVAL';

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title="Purchase Order Details"
            size="xl"
            centered
            closeOnClickOutside={!processing}
            closeOnEscape={!processing}
        >
            {loading ? (
                <Stack align="center" py="xl">
                    <Loader color="blue" />
                    <Text size="sm" c="dimmed">
                        Loading purchase order...
                    </Text>
                </Stack>
            ) : error && !purchaseOrder ? (
                <Alert color="red">{error}</Alert>
            ) : purchaseOrder ? (
                <Stack gap="md">
                    {error && (
                        <Alert
                            color="red"
                            onClose={() => setError(null)}
                            withCloseButton
                        >
                            {error}
                        </Alert>
                    )}

                    <Paper withBorder p="md" radius="md">
                        <Group justify="space-between" align="flex-start">
                            <div>
                                <Title order={3}>
                                    {purchaseOrder.poNumber}
                                </Title>
                                <Text size="sm" c="dimmed" mt={4}>
                                    Created {formatDate(purchaseOrder.createdAt)}
                                </Text>
                            </div>

                            <Badge
                                color={statusColors[purchaseOrder.status]}
                                size="lg"
                            >
                                {purchaseOrder.status.replaceAll('_', ' ')}
                            </Badge>
                        </Group>

                        <Divider my="md" />

                        <Grid>
                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Supplier
                                </Text>
                                <Text fw={500}>
                                    {purchaseOrder.supplierName}
                                </Text>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Created By
                                </Text>
                                <Text fw={500}>
                                    {purchaseOrder.createdByName}
                                </Text>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Approved By
                                </Text>
                                <Text fw={500}>
                                    {purchaseOrder.approvedByName || '-'}
                                </Text>
                                {purchaseOrder.approvedAt && (
                                    <Text size="xs" c="dimmed">
                                        {formatDate(purchaseOrder.approvedAt)}
                                    </Text>
                                )}
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Rejected By
                                </Text>
                                <Text fw={500}>
                                    {purchaseOrder.rejectedByName || '-'}
                                </Text>
                                {purchaseOrder.rejectedAt && (
                                    <Text size="xs" c="dimmed">
                                        {formatDate(purchaseOrder.rejectedAt)}
                                    </Text>
                                )}
                            </Grid.Col>
                        </Grid>
                    </Paper>

                    {purchaseOrder.rejectionReason && (
                        <Alert color="red" title="Rejection Reason">
                            {purchaseOrder.rejectionReason}
                        </Alert>
                    )}

                    <div>
                        <Title order={4} mb="sm">
                            Order Items
                        </Title>

                        <Stack gap="sm">
                            {purchaseOrder.items.map((item) => (
                                <Paper
                                    key={item.id}
                                    withBorder
                                    p="md"
                                    radius="md"
                                >
                                    <Group
                                        justify="space-between"
                                        align="flex-start"
                                    >
                                        <div>
                                            <Text fw={600}>
                                                {item.productName}
                                            </Text>
                                            <Text size="xs" c="dimmed">
                                                SKU: {item.productSku}
                                            </Text>
                                        </div>

                                        <div style={{ textAlign: 'right' }}>
                                            <Text size="sm">
                                                Qty: {item.orderedQuantity}
                                            </Text>
                                            {item.unitBuyingPrice !== null && (
                                                <Text size="sm" c="dimmed">
                                                    Unit price: {formatAmount(
                                                        item.unitBuyingPrice
                                                    )}
                                                </Text>
                                            )}
                                            {item.totalAmount !== null && (
                                                <Text fw={600} size="sm">
                                                    {formatAmount(item.totalAmount)}
                                                </Text>
                                            )}
                                        </div>
                                    </Group>

                                    <Divider my="sm" />

                                    <Text size="xs" fw={600} c="dimmed" mb="xs">
                                        Warehouse Allocations
                                    </Text>

                                    <Stack gap={6}>
                                        {item.allocations.map((allocation) => (
                                            <Group
                                                key={allocation.id}
                                                justify="space-between"
                                            >
                                                <div>
                                                    <Text size="sm">
                                                        {allocation.warehouseName}
                                                    </Text>
                                                    <Text size="xs" c="dimmed">
                                                        PR #{allocation.purchaseRequisitionId}
                                                    </Text>
                                                </div>

                                                <Text size="sm" fw={500}>
                                                    {allocation.allocatedQuantity}
                                                </Text>
                                            </Group>
                                        ))}
                                    </Stack>
                                </Paper>
                            ))}
                        </Stack>
                    </div>

                    <Paper withBorder p="md" radius="md">
                        <Group justify="space-between">
                            <Text fw={600}>Order Total</Text>
                            <Title order={3}>
                                {purchaseOrder.totalAmount === null
                                    ? '-'
                                    : formatAmount(purchaseOrder.totalAmount)}
                            </Title>
                        </Group>
                    </Paper>

                    {rejectionMode && (
                        <Paper withBorder p="md" radius="md">
                            <Stack gap="sm">
                                <Textarea
                                    label="Rejection Reason"
                                    placeholder="Explain why this purchase order is being rejected"
                                    value={rejectionReason}
                                    onChange={(event) =>
                                        setRejectionReason(event.currentTarget.value)
                                    }
                                    minRows={3}
                                    required
                                />

                                <Group justify="flex-end">
                                    <Button
                                        variant="default"
                                        onClick={() => {
                                            setRejectionMode(false);
                                            setRejectionReason('');
                                            setError(null);
                                        }}
                                        disabled={processing}
                                    >
                                        Cancel
                                    </Button>

                                    <Button
                                        color="red"
                                        leftSection={<IconX size={16} />}
                                        onClick={handleReject}
                                        loading={processing}
                                    >
                                        Confirm Rejection
                                    </Button>
                                </Group>
                            </Stack>
                        </Paper>
                    )}

                    <Divider />

                    <Group justify="space-between">
                        <Button
                            variant="default"
                            onClick={onClose}
                            disabled={processing}
                        >
                            Close
                        </Button>

                        <Group>
                            {canDownloadPdf &&
                                purchaseOrder.status === 'APPROVED' && (
                                    <Button
                                        color="blue"
                                        variant="light"
                                        leftSection={<IconDownload size={16} />}
                                        onClick={handleDownloadPdf}
                                        loading={downloading}
                                    >
                                        Download PDF
                                    </Button>
                                )}

                            {canReview && isPending && !rejectionMode && (
                                <>
                                    <Button
                                        color="red"
                                        variant="light"
                                        leftSection={<IconX size={16} />}
                                        onClick={() => setRejectionMode(true)}
                                        disabled={processing}
                                    >
                                        Reject
                                    </Button>

                                    <Button
                                        color="green"
                                        leftSection={<IconCheck size={16} />}
                                        onClick={handleApprove}
                                        loading={processing}
                                    >
                                        Approve
                                    </Button>
                                </>
                            )}
                        </Group>
                    </Group>
                </Stack>
            ) : null}
        </Modal>
    );
}
