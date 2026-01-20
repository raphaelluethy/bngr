import type { CustomBang } from "./db";

export interface BngrBangsExportV1 {
    version: 1;
    exportedAt: string;
    bangs: Array<{
        bang: string;
        url: string;
        description: string;
    }>;
}

export type BngrBangsExport = BngrBangsExportV1;

/**
 * Serialize custom bangs to export format
 */
export function serializeCustomBangs(bangs: CustomBang[]): string {
    const exportData: BngrBangsExportV1 = {
        version: 1,
        exportedAt: new Date().toISOString(),
        bangs: bangs.map(({ bang, url, description }) => ({
            bang,
            url,
            description,
        })),
    };
    return JSON.stringify(exportData, null, 2);
}

/**
 * Parse and validate import data
 */
export function parseCustomBangsExport(
    data: string,
):
    | { success: true; bangs: BngrBangsExportV1["bangs"] }
    | { success: false; error: string } {
    try {
        const parsed = JSON.parse(data);

        if (typeof parsed !== "object" || parsed === null) {
            return {
                success: false,
                error: "Invalid format: expected JSON object",
            };
        }

        if (parsed.version !== 1) {
            return {
                success: false,
                error: `Unsupported version: ${parsed.version}. Expected version 1.`,
            };
        }

        if (!Array.isArray(parsed.bangs)) {
            return {
                success: false,
                error: "Invalid format: bangs must be an array",
            };
        }

        const validatedBangs: BngrBangsExportV1["bangs"] = [];

        for (let i = 0; i < parsed.bangs.length; i++) {
            const bang = parsed.bangs[i];

            if (typeof bang !== "object" || bang === null) {
                return {
                    success: false,
                    error: `Invalid bang at index ${i}: expected object`,
                };
            }

            if (typeof bang.bang !== "string" || bang.bang.trim() === "") {
                return {
                    success: false,
                    error: `Invalid bang at index ${i}: bang must be a non-empty string`,
                };
            }

            if (typeof bang.url !== "string" || bang.url.trim() === "") {
                return {
                    success: false,
                    error: `Invalid bang at index ${i}: url must be a non-empty string`,
                };
            }

            if (typeof bang.description !== "string") {
                return {
                    success: false,
                    error: `Invalid bang at index ${i}: description must be a string`,
                };
            }

            validatedBangs.push({
                bang: bang.bang.trim(),
                url: bang.url.trim(),
                description: bang.description.trim(),
            });
        }

        return { success: true, bangs: validatedBangs };
    } catch (e) {
        if (e instanceof SyntaxError) {
            return { success: false, error: "Invalid JSON format" };
        }
        return { success: false, error: "Failed to parse import data" };
    }
}
