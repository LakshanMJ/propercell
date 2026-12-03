import api from './axios';

export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    roleId: number;
    roleName: string;
    warehouseId: number | null;
    warehouseName: string | null;
    profileImage: string | null;
    active: boolean;
}

export interface CreateUserRequest {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    roleId: number;
    warehouseId?: number | null;
}

export interface UpdateUserRequest {
    firstName: string;
    lastName: string;
    email: string;
    roleId: number;
    warehouseId?: number | null;
}

export interface UserPage {
    content: User[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
    first: boolean;
    last: boolean;
}

export const getUsers = async (
    page = 0,
    size = 10,
    search = '',
    sortBy = 'id',
    direction = 'asc'
): Promise<UserPage> => {
    const response = await api.get<User>('/users', {
        params: { page, size, search: search || undefined, sortBy, direction },
    });

    return response.data as unknown as UserPage;
};

export const createUser = async (
    data: CreateUserRequest,
    profileImage?: File | null
): Promise<User> => {
    const formData = new FormData();

    formData.append(
        'user',
        new File(
            [JSON.stringify(data)],
            'user.json',
            { type: 'application/json' }
        )
    );

    if (profileImage) {
        formData.append('profileImage', profileImage);
    }

    const response = await api.post<User>('/users', formData);

    return response.data;
};

export const updateUser = async (
    id: number,
    data: UpdateUserRequest,
    profileImage?: File | null
): Promise<User> => {
    const formData = new FormData();

    formData.append(
        'user',
        new File(
            [JSON.stringify(data)],
            'user.json',
            { type: 'application/json' }
        )
    );

    if (profileImage) {
        formData.append('profileImage', profileImage);
    }

    const response = await api.put<User>(
        `/users/${id}`,
        formData
    );

    return response.data;
};

export const deleteUser = async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
};

export const getUserById = async (id: number): Promise<User> => {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
};

export const updateUserStatus = async (
    id: number,
    active: boolean
): Promise<User> => {
    const response = await api.patch<User>(
        `/users/${id}/status`,
        null,
        { params: { active } }
    );

    return response.data;
};