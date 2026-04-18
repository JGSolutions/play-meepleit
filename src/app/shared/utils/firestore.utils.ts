/* eslint-disable @typescript-eslint/no-explicit-any */
import { Timestamp } from "@angular/fire/firestore";

/**
 * Sanitizes an object for Firestore by recursively removing undefined properties.
 * Firestore throws an error if any property value is undefined.
 */
export const sanitizeFirestoreData = (obj: any): any => {
    const sanitized: any = {};
    Object.keys(obj).forEach((key) => {
        const value = obj[key];
        if (value !== undefined) {
            if (value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Timestamp)) {
                sanitized[key] = sanitizeFirestoreData(value);
            } else if (Array.isArray(value)) {
                sanitized[key] = value.map(item => (typeof item === 'object' && item !== null) ? sanitizeFirestoreData(item) : item);
            } else {
                sanitized[key] = value;
            }
        }
    });
    return sanitized;
};
