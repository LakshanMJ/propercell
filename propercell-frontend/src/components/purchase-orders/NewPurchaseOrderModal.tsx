
import { useEffect, useState } from 'react';
import {
    ActionIcon,
    Alert,
    Button,
    Grid,
    Group,
    Loader,
    Modal,
    NumberInput,
    Paper,
    Select,
    Stack,
    Text,
} from '@mantine/core';
import { IconPlus, IconTrash } from '@tabler/icons-react';

import {
    getSuppliers,
    type Supplier,
} from '../../api/supplierService';

import {
    getActiveProducts,
    type Product,
} from '../../api/productService';

import {
    getEligibleRequisitionItems,
    createPurchaseOrder,
    type EligibleRequisitionItem,
    type CreatePurchaseOrderItemRequest,
} from '../../api/purchaseOrderService';

interface NewPurchaseOrderModalProps {
    opened: boolean;
    onClose: () => void;
    onCreated: () => void;
}

interface AllocationForm {
    purchaseRequisitionItemId: string | null;
    allocatedQuantity: number;
}

interface PurchaseOrderLineForm {
    productId: string | null;
    unitBuyingPrice: number;
    allocations: AllocationForm[];
}

const createEmptyLine = (): PurchaseOrderLineForm => ({
    productId: null,
    unitBuyingPrice: 0,
    allocations: [
        {
            purchaseRequisitionItemId: null,
            allocatedQuantity: 1,
        },
    ],
});

export default function NewPurchaseOrderModal({
    opened,
    onClose,
    onCreated,
}: NewPurchaseOrderModalProps) {
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [eligibleItems, setEligibleItems] =
        useState<EligibleRequisitionItem[]>([]);

    const [supplierId, setSupplierId] = useState<string | null>(null);

    const [items, setItems] = useState<PurchaseOrderLineForm[]>([
        createEmptyLine(),
    ]);

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!opened) return;

        let active = true;

        const loadFormData = async () => {
            setLoading(true);
            setError(null);

            try {
                const [supplierResponse, productResponse, requisitionResponse] =
                    await Promise.all([
                        getSuppliers({
                            page: 0,
                            size: 100,
                            sortBy: 'id',
                            direction: 'asc',
                            active: true,
                        }),
                        getActiveProducts(0, 100),
                        getEligibleRequisitionItems(),
                    ]);

                let allSuppliers = [...supplierResponse.content];
                let allProducts = [...productResponse.content];

                for (
                    let page = 1;
                    page < supplierResponse.totalPages;
                    page++
                ) {
                    const response = await getSuppliers({
                        page,
                        size: 100,
                        sortBy: 'id',
                        direction: 'asc',
                        active: true,
                    });

                    allSuppliers = [
                        ...allSuppliers,
                        ...response.content,
                    ];
                }

                for (
                    let page = 1;
                    page < productResponse.totalPages;
                    page++
                ) {
                    const response = await getActiveProducts(page, 100);

                    allProducts = [
                        ...allProducts,
                        ...response.content,
                    ];
                }

                if (active) {
                    setSuppliers(allSuppliers.filter((s) => s.active));
                    setProducts(allProducts.filter((p) => p.active));
                    setEligibleItems(requisitionResponse);
                }
            } catch (err) {
                console.error('Failed to load purchase order form data:', err);

                if (active) {
                    setError(
                        'Unable to load suppliers, products or eligible requisition items. Please try again.'
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadFormData();

        return () => {
            active = false;
        };
    }, [opened]);

    const handleClose = () => {
        setSupplierId(null);
        setItems([createEmptyLine()]);
        setError(null);
        onClose();
    };

    const activeProductIds = new Set(
        products.map((product) => product.id)
    );

    const availableProducts = products.filter((product) => {
        const hasEligibleRequisition = eligibleItems.some(
            (item) => item.productId === product.id
        );

        const alreadySelected = items.some(
            (line) => line.productId === String(product.id)
        );

        return hasEligibleRequisition && !alreadySelected;
    });

    // const getSelectedRequisitionItemIds = (
    //     excludedLineIndex: number,
    //     excludedAllocationIndex: number
    // ) => {
    //     return items.flatMap((line, lineIndex) =>
    //         line.allocations
    //             .filter((allocation, allocationIndex) => {
    //                 return !(
    //                     lineIndex === excludedLineIndex &&
    //                     allocationIndex === excludedAllocationIndex
    //                 );
    //             })
    //             .map((allocation) => allocation.purchaseRequisitionItemId)
    //             .filter((id): id is string => id !== null)
    //     );
    // };

    const getSelectedRequisitionItemIds = (
        excludedLineIndex: number,
        excludedAllocationIndex: number
    ) => {
        return items.flatMap((line, lineIndex) =>
            line.allocations
                .filter(
                    (_, allocationIndex) =>
                        lineIndex !== excludedLineIndex ||
                        allocationIndex !== excludedAllocationIndex
                )
                .map(({ purchaseRequisitionItemId }) => purchaseRequisitionItemId)
                .filter((id): id is string => id !== null)
        );
    };

    const getAllocationOptions = (
        lineIndex: number,
        allocationIndex: number
    ) => {
        const productId = items[lineIndex].productId;

        if (!productId) return [];

        const selectedElsewhere = getSelectedRequisitionItemIds(
            lineIndex,
            allocationIndex
        );

        return eligibleItems
            .filter(
                (item) =>
                    item.productId === Number(productId) &&
                    activeProductIds.has(item.productId) &&
                    !selectedElsewhere.includes(
                        String(item.purchaseRequisitionItemId)
                    )
            )
            .map((item) => ({
                value: String(item.purchaseRequisitionItemId),
                label:
                    `PR #${item.purchaseRequisitionId} - ` +
                    `${item.warehouseName} - ` +
                    `Remaining: ${item.remainingQuantity} - ` +
                    `Already ordered: ${item.orderedQuantity}`,

            }));
    };

    const handleAddLine = () => {
        setItems((previous) => [
            ...previous,
            createEmptyLine(),
        ]);
    };

    const handleRemoveLine = (lineIndex: number) => {
        setItems((previous) =>
            previous.filter((_, index) => index !== lineIndex)
        );
    };

    const handleProductChange = (
        lineIndex: number,
        productId: string | null
    ) => {
        setItems((previous) =>
            previous.map((line, index) =>
                index === lineIndex
                    ? {
                        ...line,
                        productId,
                        allocations: [
                            {
                                purchaseRequisitionItemId: null,
                                allocatedQuantity: 1,
                            },
                        ],
                    }
                    : line
            )
        );
    };

    const handlePriceChange = (
        lineIndex: number,
        price: number
    ) => {
        setItems((previous) =>
            previous.map((line, index) =>
                index === lineIndex
                    ? { ...line, unitBuyingPrice: price }
                    : line
            )
        );
    };

    const handleAddAllocation = (lineIndex: number) => {
        setItems((previous) =>
            previous.map((line, index) =>
                index === lineIndex
                    ? {
                        ...line,
                        allocations: [
                            ...line.allocations,
                            {
                                purchaseRequisitionItemId: null,
                                allocatedQuantity: 1,
                            },
                        ],
                    }
                    : line
            )
        );
    };

    const handleRemoveAllocation = (
        lineIndex: number,
        allocationIndex: number
    ) => {
        setItems((previous) =>
            previous.map((line, index) =>
                index === lineIndex
                    ? {
                        ...line,
                        allocations: line.allocations.filter(
                            (_, i) => i !== allocationIndex
                        ),
                    }
                    : line
            )
        );
    };

    const handleAllocationChange = (
        lineIndex: number,
        allocationIndex: number,
        value: string | null
    ) => {
        setItems((previous) =>
            previous.map((line, index) =>
                index === lineIndex
                    ? {
                        ...line,
                        allocations: line.allocations.map(
                            (allocation, i) =>
                                i === allocationIndex
                                    ? {
                                        ...allocation,
                                        purchaseRequisitionItemId: value,
                                    }
                                    : allocation
                        ),
                    }
                    : line
            )
        );
    };

    const handleAllocationQuantityChange = (
        lineIndex: number,
        allocationIndex: number,
        quantity: number
    ) => {
        setItems((previous) =>
            previous.map((line, index) =>
                index === lineIndex
                    ? {
                        ...line,
                        allocations: line.allocations.map(
                            (allocation, i) =>
                                i === allocationIndex
                                    ? {
                                        ...allocation,
                                        allocatedQuantity: quantity,
                                    }
                                    : allocation
                        ),
                    }
                    : line
            )
        );
    };

    const handleSubmit = async () => {
        setError(null);

        if (!supplierId) {
            setError('Please select a supplier.');
            return;
        }

        if (items.length === 0) {
            setError('Please add at least one product.');
            return;
        }

        for (const line of items) {
            if (!line.productId) {
                setError('Please select a product for every line.');
                return;
            }

            if (
                !Number.isFinite(line.unitBuyingPrice) ||
                line.unitBuyingPrice <= 0
            ) {
                setError('All buying prices must be greater than zero.');
                return;
            }

            if (line.allocations.length === 0) {
                setError('Every product must have at least one PR allocation.');
                return;
            }

            if (
                line.allocations.some(
                    (allocation) =>
                        !allocation.purchaseRequisitionItemId
                )
            ) {
                setError('Please select a PR for every allocation.');
                return;
            }

            if (
                line.allocations.some(
                    (allocation) =>
                        !Number.isInteger(allocation.allocatedQuantity) ||
                        allocation.allocatedQuantity <= 0
                )
            ) {
                setError('Allocation quantities must be positive whole numbers.');
                return;
            }

            for (const allocation of line.allocations) {
                const requisitionItem = eligibleItems.find(
                    (item) =>
                        String(item.purchaseRequisitionItemId) ===
                        allocation.purchaseRequisitionItemId
                );

                if (
                    !requisitionItem ||
                    requisitionItem.productId !== Number(line.productId)
                ) {
                    setError('Invalid product and PR allocation combination.');
                    return;
                }

                if (
                    allocation.allocatedQuantity >
                    requisitionItem.remainingQuantity
                ) {
                    setError(
                        `Allocation for PR #${requisitionItem.purchaseRequisitionId} exceeds its remaining quantity.`
                    );
                    return;
                }
            }
        }

        const productIds = items.map((line) => line.productId);

        if (new Set(productIds).size !== productIds.length) {
            setError('A product can only be added once to a purchase order.');
            return;
        }

        const allocationIds = items.flatMap((line) =>
            line.allocations.map(
                (allocation) => allocation.purchaseRequisitionItemId
            )
        );

        if (new Set(allocationIds).size !== allocationIds.length) {
            setError('A PR item cannot be allocated more than once.');
            return;
        }

        const requestItems: CreatePurchaseOrderItemRequest[] =
            items.map((line) => ({
                productId: Number(line.productId),
                unitBuyingPrice: line.unitBuyingPrice,
                allocations: line.allocations.map((allocation) => ({
                    purchaseRequisitionItemId: Number(
                        allocation.purchaseRequisitionItemId
                    ),
                    allocatedQuantity: allocation.allocatedQuantity,
                })),
            }));

        setSubmitting(true);

        try {
            await createPurchaseOrder({
                supplierId: Number(supplierId),
                items: requestItems,
            });

            onCreated();
            handleClose();
        } catch (err) {
            console.error('Failed to create purchase order:', err);

            setError(
                'Unable to create purchase order. The supplier, PR allocations or quantities may have changed. Please refresh and try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title={
                <Text fw={600} size="lg">
                    Create Purchase Order
                </Text>
            }
            size="900px"
            centered
            padding="md"
            radius="md"
        >
            {loading ? (
                <Stack align="center" py="xl">
                    <Loader color="blue" />
                    <Text size="sm" c="dimmed">
                        Loading suppliers, products and requisitions...
                    </Text>
                </Stack>
            ) : (
                <Stack gap="md">
                    {error && (
                        <Alert color="red" title="Purchase order error">
                            {error}
                        </Alert>
                    )}

                    <Paper withBorder p="sm" radius="md">
                        <Select
                            label="Supplier"
                            placeholder="Select supplier"
                            data={suppliers.map((supplier) => ({
                                value: String(supplier.id),
                                label: supplier.name,
                            }))}
                            value={supplierId}
                            onChange={setSupplierId}
                            searchable
                            nothingFoundMessage="No suppliers found"
                            required
                        />
                    </Paper>

                    <Paper withBorder p="sm" radius="md">
                        <Group justify="space-between" mb="md">
                            <Text fw={600} size="sm">
                                Purchase Order Products
                            </Text>

                            {/* <Button
                                size="xs"
                                variant="light"
                                color="blue"
                                leftSection={<IconPlus size={15} />}
                                onClick={handleAddLine}
                                disabled={availableProducts.length === 0}
                            >
                                Add Product
                            </Button> */}
                        </Group>

                        <Stack gap="md">
                            {items.map((line, lineIndex) => {
                                // const selectedProduct = products.find(
                                //     (product) =>
                                //         String(product.id) === line.productId
                                // );

                                return (
                                    <Paper
                                        key={lineIndex}
                                        withBorder
                                        p="sm"
                                        radius="md"
                                    >
                                        <Group
                                            justify="space-between"
                                            mb="sm"
                                        >
                                            <Text fw={600} size="sm">
                                                Product {lineIndex + 1}
                                            </Text>

                                            <ActionIcon
                                                color="red"
                                                variant="light"
                                                onClick={() =>
                                                    handleRemoveLine(lineIndex)
                                                }
                                                disabled={items.length === 1}
                                                aria-label="Remove product"
                                            >
                                                <IconTrash size={17} />
                                            </ActionIcon>
                                        </Group>

                                        <Grid align="end">
                                            <Grid.Col span={{ base: 12, sm: 7 }}>
                                                <Select
                                                    label="Product"
                                                    placeholder="Select product"
                                                    searchable
                                                    data={products
                                                        .filter((product) => {
                                                            const usedByOtherLine =
                                                                items.some(
                                                                    (other, index) =>
                                                                        index !== lineIndex &&
                                                                        other.productId === String(product.id)
                                                                );

                                                            return !usedByOtherLine &&
                                                                eligibleItems.some(
                                                                    (eligible) =>
                                                                        eligible.productId === product.id
                                                                );
                                                        })
                                                        .map((product) => ({
                                                            value: String(product.id),
                                                            label: `${product.name} (${product.sku})`,
                                                        }))}
                                                    value={line.productId}
                                                    onChange={(value) =>
                                                        handleProductChange(
                                                            lineIndex,
                                                            value
                                                        )
                                                    }
                                                    nothingFoundMessage="No eligible products found"
                                                    required
                                                />
                                            </Grid.Col>

                                            <Grid.Col span={{ base: 12, sm: 5 }}>
                                                <NumberInput
                                                    label="Unit Buying Price"
                                                    placeholder="Enter buying price"
                                                    min={0}
                                                    decimalScale={2}
                                                    fixedDecimalScale
                                                    thousandSeparator=","
                                                    allowNegative={false}
                                                    value={line.unitBuyingPrice}
                                                    onChange={(value) =>
                                                        handlePriceChange(
                                                            lineIndex,
                                                            Number(value) || 0
                                                        )
                                                    }
                                                    required
                                                />
                                            </Grid.Col>
                                        </Grid>

                                        {/* {selectedProduct && (
                                            <Text size="xs" c="dimmed" mt="xs">
                                                SKU: {selectedProduct.sku}
                                            </Text>
                                        )} */}

                                        <Group
                                            justify="space-between"
                                            mt="lg"
                                            mb="sm"
                                        >
                                            <Text fw={600} size="sm">
                                                PR Allocations
                                            </Text>

                                            <Button
                                                size="xs"
                                                variant="subtle"
                                                color="blue"
                                                leftSection={<IconPlus size={14} />}
                                                onClick={() =>
                                                    handleAddAllocation(lineIndex)
                                                }
                                                disabled={!line.productId}
                                            >
                                                Add Allocation
                                            </Button>
                                        </Group>

                                        <Stack gap="sm">
                                            {line.allocations.map(
                                                (allocation, allocationIndex) => {
                                                    const selectedPR =
                                                        eligibleItems.find(
                                                            (item) =>
                                                                String(item.purchaseRequisitionItemId) ===
                                                                allocation.purchaseRequisitionItemId
                                                        );

                                                    return (
                                                        <Grid
                                                            key={allocationIndex}
                                                            align="end"
                                                            // gutter="sm"
                                                            style={{ gap: 'var(--mantine-spacing-sm)' }}
                                                        >
                                                            <Grid.Col
                                                                span={{ base: 12, sm: 7 }}
                                                            >
                                                                <Select
                                                                    label={
                                                                        allocationIndex === 0
                                                                            ? 'Purchase Requisition'
                                                                            : undefined
                                                                    }
                                                                    placeholder="Select PR allocation"
                                                                    searchable
                                                                    data={getAllocationOptions(
                                                                        lineIndex,
                                                                        allocationIndex
                                                                    )}
                                                                    value={
                                                                        allocation.purchaseRequisitionItemId
                                                                    }
                                                                    onChange={(value) =>
                                                                        handleAllocationChange(
                                                                            lineIndex,
                                                                            allocationIndex,
                                                                            value
                                                                        )
                                                                    }
                                                                    nothingFoundMessage="No eligible PR items"
                                                                    required
                                                                />
                                                            </Grid.Col>

                                                            <Grid.Col
                                                                span={{ base: 8, sm: 3 }}
                                                            >
                                                                <NumberInput
                                                                    label={
                                                                        allocationIndex === 0
                                                                            ? 'Quantity'
                                                                            : undefined
                                                                    }
                                                                    min={1}
                                                                    max={
                                                                        selectedPR?.remainingQuantity
                                                                    }
                                                                    allowDecimal={false}
                                                                    allowNegative={false}
                                                                    value={
                                                                        allocation.allocatedQuantity
                                                                    }
                                                                    onChange={(value) =>
                                                                        handleAllocationQuantityChange(
                                                                            lineIndex,
                                                                            allocationIndex,
                                                                            Number(value) || 0
                                                                        )
                                                                    }
                                                                    required
                                                                />
                                                            </Grid.Col>

                                                            <Grid.Col
                                                                span={{ base: 4, sm: 2 }}
                                                            >
                                                                <Group justify="flex-end">
                                                                    <ActionIcon
                                                                        color="red"
                                                                        variant="light"
                                                                        size="lg"
                                                                        onClick={() =>
                                                                            handleRemoveAllocation(
                                                                                lineIndex,
                                                                                allocationIndex
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            line.allocations.length === 1
                                                                        }
                                                                        aria-label="Remove allocation"
                                                                    >
                                                                        <IconTrash size={17} />
                                                                    </ActionIcon>
                                                                </Group>
                                                            </Grid.Col>

                                                            {/* {selectedPR && (
                                                                <Grid.Col span={12}>
                                                                    <Text
                                                                        size="xs"
                                                                        c="dimmed"
                                                                    >
                                                                        PR #{selectedPR.purchaseRequisitionId}
                                                                        {' · '}
                                                                        {selectedPR.warehouseName}
                                                                        {' · '}
                                                                        Requested: {selectedPR.requestedQuantity}
                                                                        {' · '}
                                                                        Already ordered: {selectedPR.orderedQuantity}
                                                                        {' · '}
                                                                        Remaining: {selectedPR.remainingQuantity}
                                                                    </Text>
                                                                </Grid.Col>
                                                            )} */}
                                                        </Grid>
                                                    );
                                                }
                                            )}
                                        </Stack>
                                    </Paper>
                                );
                            })}
                        </Stack>
                        <Group justify="flex-end" mt="md">
                            <Button
                                size="xs"
                                variant="light"
                                color="blue"
                                leftSection={<IconPlus size={15} />}
                                onClick={handleAddLine}
                                disabled={availableProducts.length === 0}
                            >
                                Add Product
                            </Button>
                        </Group>
                        {eligibleItems.length === 0 && (
                            <Text size="sm" c="dimmed" mt="sm">
                                No eligible purchase requisition items are available.
                            </Text>
                        )}
                    </Paper>

                    <Group justify="flex-end">
                        <Button
                            variant="default"
                            onClick={handleClose}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>

                        <Button
                            color="blue"
                            onClick={handleSubmit}
                            loading={submitting}
                            disabled={
                                suppliers.length === 0 ||
                                products.length === 0 ||
                                eligibleItems.length === 0
                            }
                        >
                            Create Purchase Order
                        </Button>
                    </Group>
                </Stack>
            )}
        </Modal>
    );
}
