
import { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Group,
    Modal,
    NumberInput,
    Select,
    Stack,
    Textarea,
} from '@mantine/core';

import { getProducts } from '../../api/productService';
import type { Product } from '../../api/productService';

import { getWarehouses } from '../../api/warehouseService';
import type { Warehouse } from '../../api/warehouseService';

import { createStockMovement } from '../../api/stockMovementService';

type MovementType = 'IN' | 'TRANSFER';

interface StockMovementModalProps {
    opened: boolean;
    movementType: MovementType;
    onClose: () => void;
    onSuccess: () => void;
}

const StockMovementModal = ({
    opened,
    movementType,
    onClose,
    onSuccess,
}: StockMovementModalProps) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

    const [productId, setProductId] = useState<string | null>(null);
    const [sourceWarehouseId, setSourceWarehouseId] =
        useState<string | null>(null);
    const [destinationWarehouseId, setDestinationWarehouseId] =
        useState<string | null>(null);

    const [quantity, setQuantity] = useState<number | string>(1);
    const [buyingPrice, setBuyingPrice] = useState<number | string>('');
    const [sellingPrice, setSellingPrice] = useState<number | string>('');
    const [note, setNote] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!opened) return;

        setProductId(null);
        setSourceWarehouseId(null);
        setDestinationWarehouseId(null);
        setQuantity(1);
        setBuyingPrice('');
        setSellingPrice('');
        setNote('');
        setError(null);

        Promise.all([
            getProducts(0, 100),
            getWarehouses(),
        ])
            .then(([productData, warehouseData]) => {
                setProducts(productData.content.filter((p) => p.active));
                setWarehouses(warehouseData.filter((w) => w.active));
            })
            .catch((err) => {
                console.error('Failed to load movement form data:', err);
                setError('Failed to load products or shops.');
            });
    }, [opened]);

    const handleSubmit = async () => {
        if (
            !productId ||
            !destinationWarehouseId ||
            quantity === '' ||
            Number(quantity) <= 0
        ) {
            return;
        }

        if (
            movementType === 'IN' &&
            (
                buyingPrice === '' ||
                Number(buyingPrice) <= 0 ||
                sellingPrice === '' ||
                Number(sellingPrice) <= 0
            )
        ) {
            return;
        }

        if (
            movementType === 'TRANSFER' &&
            (!sourceWarehouseId ||
                sourceWarehouseId === destinationWarehouseId)
        ) {
            return;
        }

        try {
            setLoading(true);
            setError(null);

            await createStockMovement({
                productId: Number(productId),
                movementType,
                quantity: Number(quantity),
                // sourceWarehouseId:
                //     movementType === 'TRANSFER'
                //         ? Number(sourceWarehouseId)
                //         : null,
                sourceWarehouseId:
                    movementType === 'TRANSFER'
                        ? Number(sourceWarehouseId)
                        : undefined,
                destinationWarehouseId: Number(destinationWarehouseId),
                buyingPrice:
                    movementType === 'IN' ? Number(buyingPrice) : undefined,
                sellingPrice:
                    movementType === 'IN' ? Number(sellingPrice) : undefined,
                note: note.trim(),
            });

            onClose();
            onSuccess();
        } catch (err: any) {
            const message =
                err.response?.data?.detail ||
                err.response?.data?.message ||
                err.response?.data?.title ||
                'Failed to record stock movement.';

            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const validQuantity =
        quantity !== '' && Number(quantity) > 0 &&
        Number.isInteger(Number(quantity));

    const validPrices =
        movementType !== 'IN' ||
        (
            buyingPrice !== '' &&
            Number(buyingPrice) > 0 &&
            sellingPrice !== '' &&
            Number(sellingPrice) > 0
        );

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title={movementType === 'IN' ? 'Stock IN' : 'Transfer Stock'}
            centered
            size="lg"
        >
            <Stack>
                {error && (
                    <Alert color="red" variant="light">
                        {error}
                    </Alert>
                )}

                <Select
                    label="Product"
                    placeholder="Select a product"
                    data={products.map((product) => ({
                        value: String(product.id),
                        label: `${product.name} (${product.sku})`,
                    }))}
                    value={productId}
                    onChange={setProductId}
                    searchable
                    required
                />

                {movementType === 'TRANSFER' && (
                    <Select
                        label="From Shop"
                        placeholder="Select source shop"
                        data={warehouses
                            .filter(
                                (warehouse) =>
                                    String(warehouse.id) !== destinationWarehouseId
                            )
                            .map((warehouse) => ({
                                value: String(warehouse.id),
                                label: warehouse.name,
                            }))}
                        value={sourceWarehouseId}
                        onChange={setSourceWarehouseId}
                        searchable
                        required
                    />
                )}

                <Select
                    label={
                        movementType === 'IN'
                            ? 'Destination Shop'
                            : 'To Shop'
                    }
                    placeholder="Select shop"
                    data={warehouses
                        .filter(
                            (warehouse) =>
                                movementType !== 'TRANSFER' ||
                                String(warehouse.id) !== sourceWarehouseId
                        )
                        .map((warehouse) => ({
                            value: String(warehouse.id),
                            label: warehouse.name,
                        }))}
                    value={destinationWarehouseId}
                    onChange={setDestinationWarehouseId}
                    searchable
                    required
                />

                <NumberInput
                    label="Quantity"
                    min={1}
                    allowDecimal={false}
                    value={quantity}
                    onChange={setQuantity}
                    required
                />

                {movementType === 'IN' && (
                    <>
                        <NumberInput
                            label="Buying Price per Unit (LKR)"
                            placeholder="Enter buying price"
                            min={0.0001}
                            decimalScale={4}
                            value={buyingPrice}
                            onChange={setBuyingPrice}
                            required
                        />

                        <NumberInput
                            label="Selling Price per Unit (LKR)"
                            placeholder="Enter selling price"
                            min={0.0001}
                            decimalScale={4}
                            value={sellingPrice}
                            onChange={setSellingPrice}
                            required
                        />
                    </>
                )}

                <Textarea
                    label="Note"
                    placeholder="Optional note..."
                    value={note}
                    onChange={(event) =>
                        setNote(event.currentTarget.value)
                    }
                    rows={2}
                />

                <Group justify="flex-end" mt="md">
                    <Button variant="default" onClick={onClose}>
                        Cancel
                    </Button>

                    <Button
                        onClick={handleSubmit}
                        loading={loading}
                        disabled={
                            !productId ||
                            !destinationWarehouseId ||
                            !validQuantity ||
                            !validPrices ||
                            (movementType === 'TRANSFER' &&
                                (!sourceWarehouseId ||
                                    sourceWarehouseId === destinationWarehouseId))
                        }
                    >
                        {movementType === 'IN'
                            ? 'Receive Stock'
                            : 'Transfer Stock'}
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
};

export default StockMovementModal;
