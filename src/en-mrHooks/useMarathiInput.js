
'use client';

import { useCallback, useRef } from 'react';
import { attachDevanagari } from 'marathi-transliterate';

export default function useMarathiInput(setForm, fieldName) {
    const handlerRef = useRef(null);

    const inputRef = useCallback((element) => {
        if (handlerRef.current) {
            handlerRef.current.detach();
            handlerRef.current = null;
        }

        if (!element) return;

        handlerRef.current = attachDevanagari(element, {
            defaultEnabled: true,
            enableShortcut: true,

            onTransliterate: () => {
                const completeValue = element.value ?? '';

                setForm((prev) => ({
                    ...prev,
                    [fieldName]: completeValue,
                }));
            },
        });
    }, [setForm, fieldName]);

    return inputRef;
}
