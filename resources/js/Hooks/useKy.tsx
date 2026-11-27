import { useState } from 'react';
import type { ResponsePromise } from 'ky';

export function useKy() {
	const [processing, setProcessing] = useState(false);

	async function fetchJson<T>(ky: ResponsePromise<T>): Promise<T> {
		setProcessing(true);

		try {
			return await ky.json();
		} finally {
			setProcessing(false);
		}
	}

	return {
		processing,
		fetchJson,
	};
}
