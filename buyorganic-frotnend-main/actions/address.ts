import { handleUnauthorized, session } from './session';

export type Address = {
    id: string;
    user_id: string;
    street: string;
    city: string;
    state: string;
    zip_code: string;
    country: string;
    nickname: string;
    is_default: boolean;
};

export type AddressAddResponse = {
    address_id: string;
}

export function getAddress(id: string, customSession = session): Promise<Address> {
    return customSession.get(`/addresses/${id}`)
        .then((res) => res.data)
        .catch(handleUnauthorized);
}

export function getAddresses(customSession = session): Promise<Address[]> {
    return customSession.get('/addresses')
        .then((res) => res.data)
        .catch(handleUnauthorized);
}

export function createAddress(address: Address, customSession = session): Promise<AddressAddResponse> {
    return customSession.post('/addresses', address)
        .then((res) => res.data)
        .catch(handleUnauthorized);
}

export function updateAddress(address: Address, customSession = session): Promise<Address> {
    return customSession.put(`/addresses/${address.id}`, address)
        .then((res) => res.data)
        .catch(handleUnauthorized);
}

export function deleteAddress(id: string, customSession = session): Promise<void> {
    return customSession.delete(`/addresses/${id}`)
        .then((res) => res.data)
        .catch(handleUnauthorized);
}

export function setDefaultAddress(id: string, customSession = session): Promise<Address> {
    return customSession.post(`/addresses/${id}/default`)
        .then((res) => res.data)
        .catch(handleUnauthorized);
}
