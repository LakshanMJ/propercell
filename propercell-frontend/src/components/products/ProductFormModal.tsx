
import { useEffect, useState } from 'react';
import {
    Button,
    Group,
    Modal,
    NumberInput,
    Select,
    Stack,
    TextInput,
    Textarea,
} from '@mantine/core';

import {
    createProduct,
    updateProduct,
} from '../../api/productService';

import type {
    Product,
    ProductRequest,
} from '../../api/productService';

import { getCategories } from '../../api/categoryService';
import type { Category } from '../../api/categoryService';

interface ProductFormModalProps {
    opened: boolean;
    product: Product | null;
    onClose: () => void;
    onSuccess: () => void;
}

const ProductFormModal = ({
    opened,
    product,
    onClose,
    onSuccess,
}: ProductFormModalProps) => {
    const [name, setName] = useState('');
    const [sku, setSku] = useState('');
    const [categoryId, setCategoryId] = useState<string | null>(null);
    const [brand, setBrand] = useState('');
    const [model, setModel] = useState('');
    const [unit, setUnit] = useState('');
    const [description, setDescription] = useState('');

    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (opened) {
            setName(product?.name ?? '');
            setSku(product?.sku ?? '');
            setCategoryId(product ? String(product.category.id) : null);
            setBrand(product?.brand ?? '');
            setModel(product?.model ?? '');
            setUnit(product?.unit ?? '');
            setDescription(product?.description ?? '');

            getCategories()
                .then(setCategories)
                .catch((error) => {
                    console.error('Failed to load categories:', error);
                });
        }
    }, [opened, product]);

    const handleSubmit = async () => {
        if (!categoryId) return;

        try {
            setLoading(true);

            const data: ProductRequest = {
                name: name.trim(),
                sku: sku.trim(),
                categoryId: Number(categoryId),
                brand: brand.trim(),
                model: model.trim(),
                unit: unit.trim(),
                description: description.trim(),
            };

            if (product) {
                await updateProduct(product.id, data);
            } else {
                await createProduct(data);
            }

            onClose();
            onSuccess();
        } catch (error) {
            console.error('Failed to save product:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title={product ? 'Edit Product' : 'Add Product'}
            centered
            size="lg"
        >
            <Stack>
                <TextInput
                    label="Product Name"
                    value={name}
                    onChange={(event) => setName(event.currentTarget.value)}
                    required
                />

                <TextInput
                    label="SKU"
                    value={sku}
                    onChange={(event) => setSku(event.currentTarget.value)}
                    required
                />

                <Select
                    label="Category"
                    placeholder="Select a category"
                    data={categories.map((category) => ({
                        value: String(category.id),
                        label: category.name,
                    }))}
                    value={categoryId}
                    onChange={setCategoryId}
                    searchable
                    required
                />

                <TextInput
                    label="Brand"
                    value={brand}
                    onChange={(event) => setBrand(event.currentTarget.value)}
                />

                <TextInput
                    label="Model"
                    value={model}
                    onChange={(event) => setModel(event.currentTarget.value)}
                />

                <TextInput
                    label="Unit"
                    placeholder="e.g. Piece, Box, Meter"
                    value={unit}
                    onChange={(event) => setUnit(event.currentTarget.value)}
                />

                <Textarea
                    label="Description"
                    placeholder="Describe this product..."
                    value={description}
                    onChange={(event) => setDescription(event.currentTarget.value)}
                    rows={3}
                />

                <Group justify="flex-end" mt="md">
                    <Button variant="default" onClick={onClose}>
                        Cancel
                    </Button>

                    <Button
                        onClick={handleSubmit}
                        loading={loading}
                        disabled={
                            !name.trim() ||
                            !sku.trim() ||
                            !categoryId
                        }
                    >
                        {product ? 'Save Changes' : 'Create Product'}
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
};

export default ProductFormModal;
