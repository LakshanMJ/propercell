
import { useEffect, useState } from 'react';

import {
	Accordion,
	Badge,
	Button,
	Container,
	Group,
	Paper,
	Text,
	Title,
	Loader,
	Center,
} from '@mantine/core';

import {
	IconPlus,
	IconShieldLock,
	IconEdit,
	IconUserOff,
	IconUserCheck,
} from '@tabler/icons-react';

import { useDisclosure } from '@mantine/hooks';

import {
	getRoles,
	activateRole,
	deactivateRole,
} from '../api/roleService';

import type { Role } from '../api/roleService';

import RoleFormModal from '../components/roles/RoleFormModal';
import ConfirmModal from '../components/common/ConfirmModal';
import { formatEnumLabel } from '../utils/formatEnumLabel';

export default function Roles() {
	const [roles, setRoles] = useState<Role[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	const [modalOpened, { open: openModal, close: closeModal }] = useDisclosure(false);

	const [selectedRole, setSelectedRole] = useState<Role | null>(null);

	const [confirmOpened, setConfirmOpened] = useState(false);
	const [selectedStatusRole, setSelectedStatusRole] = useState<Role | null>(null);
	const [statusLoading, setStatusLoading] = useState(false);
	const [statusError, setStatusError] = useState<string | null>(null);

	const fetchRoles = async () => {
		try {
			setLoading(true);
			setError('');

			const data = await getRoles();
			setRoles(data);
		} catch (err) {
			console.error('Failed to load roles:', err);
			setError('Failed to load roles.');
		} finally {
			setLoading(false);
		}
	};

	const handleAddRole = () => {
		setSelectedRole(null);
		openModal();
	};

	const handleEditRole = (role: Role) => {
		setSelectedRole(role);
		openModal();
	};

	const handleToggleRoleStatus = (role: Role) => {
		setSelectedStatusRole(role);
		setConfirmOpened(true);
		setStatusError(null);
	};

	const confirmToggleRoleStatus = async () => {
		if (!selectedStatusRole) return;

		try {
			setStatusLoading(true);
			setStatusError(null);

			if (selectedStatusRole.active) {
				await deactivateRole(selectedStatusRole.id);
			} else {
				await activateRole(selectedStatusRole.id);
			}

			setConfirmOpened(false);
			setSelectedStatusRole(null);

			await fetchRoles();
		} catch (err: any) {
			const message =
				err.response?.data?.detail ||
				err.response?.data?.message ||
				err.response?.data?.title ||
				'Failed to update role status.';

			setStatusError(message);
		} finally {
			setStatusLoading(false);
		}
	};

	useEffect(() => {
		fetchRoles();
	}, []);

	return (
		<Container fluid px={0} py={0}>
			<Group justify="space-between" mb="lg">
				<div>
					<Title order={2}>Roles & Permissions</Title>
					<Text c="dimmed" size="sm" mt={4}>
						Manage system roles and their access permissions.
					</Text>
				</div>

				<Button
					leftSection={<IconPlus size={16} />}
					onClick={handleAddRole}
				>
					Add Role
				</Button>
			</Group>

			{loading ? (
				<Center py="xl">
					<Loader />
				</Center>
			) : error ? (
				<Text c="red">{error}</Text>
			) : roles.length === 0 ? (
				<Text c="dimmed">No roles found.</Text>
			) : (
				<Accordion
					multiple
					variant="separated"
					radius="md"
					chevronPosition="right"
				>
					{roles.map((role) => (
						<Accordion.Item
							key={role.id}
							value={String(role.id)}
						>
							<Accordion.Control>
								<Group justify="space-between" pr="sm">
									<Group gap="sm">
										<IconShieldLock
											size={20}
											color="gray"
										/>

										<div>
											<Text fw={600} size="sm">
												{formatEnumLabel(role.name)}
											</Text>

											<Text c="dimmed" size="xs">
												{role.description}
											</Text>
										</div>
									</Group>

									<Badge
										color={role.active ? 'green' : 'gray'}
										variant="light"
									>
										{role.active ? 'Active' : 'Inactive'}
									</Badge>
								</Group>
							</Accordion.Control>

							<Accordion.Panel>
								<Paper radius="md" p="md">
									<Text size="sm" c="dimmed">
										Permission management will be connected
										after the backend supports role permissions.
									</Text>
								</Paper>

								<Group mt="md">
									<Button
										variant="light"
										size="xs"
										leftSection={<IconEdit size={14} />}
										onClick={() => handleEditRole(role)}
									>
										Edit Role
									</Button>

									<Button
										variant="light"
										size="xs"
										color={role.active ? 'red' : 'green'}
										leftSection={
											role.active
												? <IconUserOff size={14} />
												: <IconUserCheck size={14} />
										}
										onClick={() =>
											handleToggleRoleStatus(role)
										}
									>
										{role.active
											? 'Deactivate'
											: 'Reactivate'}
									</Button>
								</Group>
							</Accordion.Panel>
						</Accordion.Item>
					))}
				</Accordion>
			)}

			<RoleFormModal
				opened={modalOpened}
				role={selectedRole}
				onClose={closeModal}
				onSuccess={fetchRoles}
			/>

			<ConfirmModal
				error={statusError}
				opened={confirmOpened}
				title={
					selectedStatusRole?.active
						? 'Deactivate Role?'
						: 'Reactivate Role?'
				}
				message={`Are you sure you want to ${selectedStatusRole?.active
					? 'deactivate'
					: 'reactivate'
					} ${selectedStatusRole?.name}?`}
				confirmLabel={
					selectedStatusRole?.active
						? 'Deactivate'
						: 'Reactivate'
				}
				confirmColor={
					selectedStatusRole?.active ? 'red' : 'green'
				}
				loading={statusLoading}
				onConfirm={confirmToggleRoleStatus}
				onClose={() => {
					setConfirmOpened(false);
					setSelectedStatusRole(null);
				}}
			/>
		</Container>
	);
}
