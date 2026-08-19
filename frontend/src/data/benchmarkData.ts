export type PayloadKey = '1 KB' | '10 KB' | '100 KB' | '1 MB';
export type Concurrency = 1 | 10 | 50 | 100 | 250 | 500;

export type TransportMetrics = {
    throughput: number;
    cpu: number;
    p50: number;
    p95: number;
    p99: number;
    payload: number;
    encode: number;
    decode: number;
};

export type BenchmarkSnapshot = {
    json: TransportMetrics;
    protobuf: TransportMetrics;
    throughputSeries: Array<{ concurrency: number; json: number; protobuf: number }>;
    cpuSeries: Array<{ time: string; json: number; protobuf: number }>;
};

const concurrencyLevels: Concurrency[] = [1, 10, 50, 100, 250, 500];
const payloads: Record<PayloadKey, { json: number; protobuf: number; scale: number }> = {
    '1 KB': { json: 13, protobuf: 8, scale: 0.38 },
    '10 KB': { json: 118, protobuf: 71, scale: 1 },
    '100 KB': { json: 1170, protobuf: 702, scale: 6.4 },
    '1 MB': { json: 11740, protobuf: 7040, scale: 38 },
};

const throughputAt = (concurrency: number, scale: number, binary: boolean) => {
    const ceiling = binary ? 8050 : 4860;
    const ramp = binary ? 4400 : 3200;
    const base = binary ? 1200 : 900;
    const payloadPenalty = Math.max(0.16, 1 - (scale - 1) * 0.045);
    return Math.round((base + (ceiling - base) * (1 - Math.exp(-concurrency / (binary ? 58 : 43))) + (concurrency >= 10 ? ramp * 0.05 : 0)) * payloadPenalty);
};

export const getBenchmarkSnapshot = (payload: PayloadKey, selectedConcurrency: Concurrency): BenchmarkSnapshot => {
    const config = payloads[payload];
    const jsonThroughput = throughputAt(selectedConcurrency, config.scale, false);
    const protobufThroughput = throughputAt(selectedConcurrency, config.scale, true);
    const loadFactor = Math.min(1.24, 0.72 + selectedConcurrency / 500);
    const json: TransportMetrics = {
        throughput: jsonThroughput,
        cpu: Number((78.4 * Math.min(1.12, loadFactor) * Math.max(0.68, 1 - (config.scale - 1) * 0.012)).toFixed(1)),
        p50: Number((24.2 * Math.max(0.48, config.scale ** 0.16) * loadFactor).toFixed(1)),
        p95: Number((42.8 * Math.max(0.5, config.scale ** 0.2) * loadFactor).toFixed(1)),
        p99: Number((61.4 * Math.max(0.5, config.scale ** 0.22) * loadFactor).toFixed(1)),
        payload: config.json,
        encode: Number((8.4 * Math.max(0.34, config.scale ** 0.25)).toFixed(1)),
        decode: Number((11.7 * Math.max(0.34, config.scale ** 0.25)).toFixed(1)),
    };
    const protobuf: TransportMetrics = {
        throughput: protobufThroughput,
        cpu: Number((51.7 * Math.min(1.12, loadFactor) * Math.max(0.69, 1 - (config.scale - 1) * 0.01)).toFixed(1)),
        p50: Number((15.1 * Math.max(0.46, config.scale ** 0.15) * loadFactor).toFixed(1)),
        p95: Number((28.6 * Math.max(0.48, config.scale ** 0.18) * loadFactor).toFixed(1)),
        p99: Number((39.2 * Math.max(0.48, config.scale ** 0.2) * loadFactor).toFixed(1)),
        payload: config.protobuf,
        encode: Number((2.8 * Math.max(0.32, config.scale ** 0.22)).toFixed(1)),
        decode: Number((3.1 * Math.max(0.32, config.scale ** 0.22)).toFixed(1)),
    };
    const cpuFluctuation = [0, 2.6, -1.1, 3.1, 0.7, 4.3, 1.8, -0.5, 2.2, 0.8];
    return {
        json,
        protobuf,
        throughputSeries: concurrencyLevels.map((level) => ({ concurrency: level, json: throughputAt(level, config.scale, false), protobuf: throughputAt(level, config.scale, true) })),
        cpuSeries: cpuFluctuation.map((offset, index) => ({ time: `${index * 2}s`, json: Number(Math.min(99, json.cpu + offset).toFixed(1)), protobuf: Number(Math.max(12, protobuf.cpu - 22 + offset * 0.45).toFixed(1)) })),
    };
};

export const payloadOptions: PayloadKey[] = ['1 KB', '10 KB', '100 KB', '1 MB'];
export const concurrencyOptions: Concurrency[] = concurrencyLevels;
export const durationOptions = [5, 10, 30];
export const sampleJson = '{\n  "request_id": "req_10294",\n  "user_id": "user_4821",\n  "region": "IN-MH",\n  "transactions": [\n    { "amount": 2499.00, "currency": "INR",\n      "status": "settled", "tags": ["retail", "mobile"] }\n  ]\n}';
export const sampleHex = '0a 09 72 65 71 5f 31 30 32 39 34\n12 09 75 73 65 72 5f 34 38 32 31\n1a 05 49 4e 2d 4d 48 22 03 49 4e 52\n2a 07 73 65 74 74 6c 65 64';
