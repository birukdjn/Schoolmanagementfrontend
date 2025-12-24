// src/utils/auth.ts

import { jwtDecode } from 'jwt-decode';

interface DecodedToken {
    nameid: string; // Corresponds to ClaimTypes.NameIdentifier (User ID)
    unique_name: string; // Corresponds to ClaimTypes.Name (Username)
    role: string;
    exp: number; // Unix timestamp
}

export function decodeJwt(token: string) {
    try {
        const decoded = jwtDecode<DecodedToken>(token);
        
        // Return only the fields your frontend needs
        return {
            userId: parseInt(decoded.nameid, 10),
            userName: decoded.unique_name,
            role: decoded.role,
            expiresAt: decoded.exp * 1000 // Convert Unix seconds to milliseconds
        };
    } catch (e) {
        console.error("Failed to decode token:", e);
        return null;
    }
}