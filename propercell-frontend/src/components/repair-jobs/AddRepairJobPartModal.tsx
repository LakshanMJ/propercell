
import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Divider,
    Group,
    Loader,
    Modal,
    NumberInput,
    Paper,
    Select,
    Stack,
    Table,
    Text,
    TextInput,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';

import {
    getActiveProducts,
    type Product,
} from '../../api/productService';

import {
    addRepairJobPart,
    previewRepairJobPartBatches,
    type RepairJobPartBatchPreview,
} from '../../api/repairJobService';

interface AddRepairJobPartModalProps {
    opened: boolean;
    onClose: () => void;
    jobId: number;
    onAdded: () => void;
}

const formatCurrency = (value: number) =>
    `LKR ${value.toLocaleString('en-LK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const formatDate = (value: string) => {
    if (!value) return '—';
    return new Date(value).toLocaleString();
};

export default function AddRepairJobPartModal({
    opened,
    onClose,
    jobId,
    onAdded,
}: AddRepairJobPartModalProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [search, setSearch] = useState('');
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

    const [quantity, setQuantity] = useState<number | string>(1);
    const [unitSellingPrice, setUnitSellingPrice] = useState<number | string>(0);

    const [batchPreview, setBatchPreview] = useState<RepairJobPartBatchPreview[]>([]);

    const [loadingProducts, setLoadingProducts] = useState(false);
    const [loadingPreview, setLoadingPreview] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const selectedProduct = products.find(
        (product) => String(product.id) === selectedProductId
    );

    const requestedQuantity = Number(quantity);
    const sellingPrice = Number(unitSellingPrice);

    const previewQuantity = batchPreview.reduce(
        (total, batch) => total + batch.quantityToUse,
        0
    );

    const lineTotal = requestedQuantity * sellingPrice;

    const resetForm = () => {
        setSearch('');
        setProducts([]);
        setSelectedProductId(null);
        setQuantity(1);
        setUnitSellingPrice(0);
        setBatchPreview([]);
        setError(null);
    };

    useEffect(() => {
        if (!opened) return;

        let active = true;

        const loadProducts = async () => {
            setLoadingProducts(true);
            setError(null);

            try {
                const response = await getActiveProducts(0, 50, search);

                if (active) {
                    setProducts(response.content);
                }
            } catch (err: any) {
                console.error('Failed to load products:', err);

                if (active) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load products. Please try again.'
                    );
                }
            } finally {
                if (active) {
                    setLoadingProducts(false);
                }
            }
        };

        loadProducts();

        return () => {
            active = false;
        };
    }, [opened, search]);

    useEffect(() => {
        if (
            !opened ||
            !selectedProductId ||
            !Number.isInteger(requestedQuantity) ||
            requestedQuantity <= 0
        ) {
            setBatchPreview([]);
            setLoadingPreview(false);
            return;
        }

        let active = true;

        const loadPreview = async () => {
            setLoadingPreview(true);
            setBatchPreview([]);
            setError(null);

            try {
                const response = await previewRepairJobPartBatches(
                    jobId,
                    Number(selectedProductId),
                    requestedQuantity
                );

                if (active) {
                    setBatchPreview(response);
                }
            } catch (err: any) {
                console.error('Failed to preview FIFO batches:', err);

                if (active) {
                    setBatchPreview([]);
                    setError(
                        err.response?.data?.message ||
                        'Unable to preview available stock batches.'
                    );
                }
            } finally {
                if (active) {
                    setLoadingPreview(false);
                }
            }
        };

        loadPreview();

        return () => {
            active = false;
        };
    }, [opened, jobId, selectedProductId, requestedQuantity]);

    const handleProductChange = (value: string | null) => {
        setSelectedProductId(value);
        setBatchPreview([]);
        setError(null);

        const product = products.find(
            (item) => String(item.id) === value
        );

        setUnitSellingPrice(product?.currentSellingPrice ?? 0);
    };

    const handleClose = () => {
        if (saving) return;

        resetForm();
        onClose();
    };

    const handleSubmit = async () => {
        setError(null);

        if (!selectedProductId || !selectedProduct) {
            setError('Please select a product.');
            return;
        }

        if (
            !Number.isInteger(requestedQuantity) ||
            requestedQuantity <= 0
        ) {
            setError('Quantity must be a positive whole number.');
            return;
        }

        if (loadingPreview) {
            setError('Please wait for the FIFO batch preview to finish.');
            return;
        }

        if (batchPreview.length === 0 || previewQuantity !== requestedQuantity) {
            setError(
                'The requested quantity is not available in the selected warehouse.'
            );
            return;
        }

        if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
            setError('Selling price must be greater than zero.');
            return;
        }

        setSaving(true);

        try {
            await addRepairJobPart(jobId, {
                productId: Number(selectedProductId),
                quantity: requestedQuantity,
                unitSellingPrice: sellingPrice,
            });

            resetForm();
            onAdded();
            onClose();
        } catch (err: any) {
            console.error('Failed to add repair part:', err);

            setError(
                err.response?.data?.message ||
                'Unable to add repair part. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title="Add Repair Part"
            size="xl"
            centered
            closeOnClickOutside={!saving}
            closeOnEscape={!saving}
        >
            <Stack gap="md">
                {error && (
                    <Alert
                        color="red"
                        icon={<IconInfoCircle size={16} />}
                    >
                        {error}
                    </Alert>
                )}

                <Text size="sm" fw={600}>
                    Product Selection
                </Text>

                <TextInput
                    label="Search Products"
                    placeholder="Search by product name or SKU"
                    value={search}
                    onChange={(event) => setSearch(event.currentTarget.value)}
                />

                <Select
                    label="Product"
                    placeholder="Select a product"
                    searchable
                    data={products.map((product) => ({
                        value: String(product.id),
                        label: `${product.name} (${product.sku})`,
                    }))}
                    value={selectedProductId}
                    onChange={handleProductChange}
                    disabled={loadingProducts || saving}
                    rightSection={
                        loadingProducts ? <Loader size="xs" /> : undefined
                    }
                    nothingFoundMessage="No products found"
                    required
                />

                {selectedProduct && (
                    <Paper withBorder p="sm" radius="md">
                        <Group justify="space-between">
                            <Stack gap={2}>
                                <Text size="sm" fw={600}>
                                    {selectedProduct.name}
                                </Text>
                                <Text size="xs" c="dimmed">
                                    SKU: {selectedProduct.sku}
                                </Text>
                            </Stack>

                            <Badge color="blue" variant="light">
                                {selectedProduct.category?.name || 'Product'}
                            </Badge>
                        </Group>

                        <Text size="sm" mt="sm">
                            Current product selling price:{' '}
                            <Text component="span" fw={600}>
                                {formatCurrency(
                                    selectedProduct.currentSellingPrice ?? 0
                                )}
                            </Text>
                        </Text>
                    </Paper>
                )}

                <Divider />

                <Text size="sm" fw={600}>
                    Quantity and Selling Price
                </Text>

                <Group grow align="flex-start">
                    <NumberInput
                        label="Quantity"
                        value={quantity}
                        onChange={setQuantity}
                        min={1}
                        step={1}
                        allowDecimal={false}
                        allowNegative={false}
                        disabled={!selectedProductId || saving}
                        required
                    />

                    <NumberInput
                        label="Common Unit Selling Price (LKR)"
                        value={unitSellingPrice}
                        onChange={setUnitSellingPrice}
                        min={0}
                        decimalScale={2}
                        fixedDecimalScale
                        thousandSeparator=","
                        disabled={!selectedProductId || saving}
                        required
                    />
                </Group>

                <Text size="xs" c="dimmed">
                    The selected selling price will apply to every unit added
                    for this repair job. Original FIFO batch prices will remain
                    unchanged.
                </Text>

                <Divider />

                <Group justify="space-between">
                    <Text size="sm" fw={600}>
                        FIFO Batch Preview
                    </Text>

                    {loadingPreview ? (
                        <Group gap="xs">
                            <Loader size="xs" />
                            <Text size="xs" c="dimmed">
                                Checking stock...
                            </Text>
                        </Group>
                    ) : batchPreview.length > 0 ? (
                        <Badge color="green" variant="light">
                            {previewQuantity} units available for this request
                        </Badge>
                    ) : null}
                </Group>

                {!selectedProductId ? (
                    <Text size="sm" c="dimmed">
                        Select a product to preview its FIFO stock batches.
                    </Text>
                ) : loadingPreview ? (
                    <Stack align="center" py="md">
                        <Loader size="sm" color="blue" />
                        <Text size="xs" c="dimmed">
                            Loading FIFO batch details...
                        </Text>
                    </Stack>
                ) : batchPreview.length === 0 ? (
                    <Text size="sm" c="dimmed">
                        No FIFO batch preview available for the requested quantity.
                    </Text>
                ) : (
                    <Table.ScrollContainer minWidth={650}>
                        <Table
                            verticalSpacing="sm"
                            horizontalSpacing="sm"
                        >
                            <Table.Thead>
                                <Table.Tr>
                                    <Table.Th>Batch</Table.Th>
                                    <Table.Th style={{ textAlign: 'right' }}>
                                        Available
                                    </Table.Th>
                                    <Table.Th style={{ textAlign: 'right' }}>
                                        To Use
                                    </Table.Th>
                                    <Table.Th style={{ textAlign: 'right' }}>
                                        Buying Price
                                    </Table.Th>
                                    <Table.Th style={{ textAlign: 'right' }}>
                                        Original Selling Price
                                    </Table.Th>
                                    <Table.Th>Received At</Table.Th>
                                </Table.Tr>
                            </Table.Thead>

                            <Table.Tbody>
                                {batchPreview.map((batch) => (
                                    <Table.Tr key={batch.batchId}>
                                        <Table.Td>
                                            #{batch.batchId}
                                        </Table.Td>

                                        <Table.Td style={{ textAlign: 'right' }}>
                                            {batch.availableQuantity}
                                        </Table.Td>

                                        <Table.Td style={{ textAlign: 'right' }}>
                                            <Text fw={600}>
                                                {batch.quantityToUse}
                                            </Text>
                                        </Table.Td>

                                        <Table.Td style={{ textAlign: 'right' }}>
                                            {formatCurrency(batch.buyingPrice)}
                                        </Table.Td>

                                        <Table.Td style={{ textAlign: 'right' }}>
                                            {formatCurrency(batch.originalSellingPrice)}
                                        </Table.Td>

                                        <Table.Td>
                                            <Text size="xs">
                                                {formatDate(batch.receivedAt)}
                                            </Text>
                                        </Table.Td>
                                    </Table.Tr>
                                ))}
                            </Table.Tbody>
                        </Table>
                    </Table.ScrollContainer>
                )}

                <Divider />

                <Paper withBorder p="sm" radius="md">
                    <Group justify="space-between">
                        <Text size="sm" c="dimmed">
                            Quantity
                        </Text>
                        <Text size="sm" fw={500}>
                            {Number.isFinite(requestedQuantity)
                                ? requestedQuantity
                                : 0}
                        </Text>
                    </Group>

                    <Group justify="space-between" mt="xs">
                        <Text size="sm" c="dimmed">
                            Unit Selling Price
                        </Text>
                        <Text size="sm" fw={500}>
                            {formatCurrency(
                                Number.isFinite(sellingPrice) ? sellingPrice : 0
                            )}
                        </Text>
                    </Group>

                    <Divider my="sm" />

                    <Group justify="space-between">
                        <Text fw={600}>Customer Charge</Text>
                        <Text fw={700} size="lg" c="blue">
                            {formatCurrency(
                                Number.isFinite(lineTotal) ? lineTotal : 0
                            )}
                        </Text>
                    </Group>
                </Paper>

                <Group justify="flex-end">
                    <Button
                        variant="default"
                        onClick={handleClose}
                        disabled={saving}
                    >
                        Cancel
                    </Button>

                    <Button
                        color="blue"
                        onClick={handleSubmit}
                        loading={saving}
                        disabled={
                            !selectedProductId ||
                            loadingProducts ||
                            loadingPreview ||
                            batchPreview.length === 0 ||
                            previewQuantity !== requestedQuantity
                        }
                    >
                        Add Part
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
}
