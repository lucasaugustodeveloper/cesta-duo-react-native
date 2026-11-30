import {
  guestSchema,
  itemSchema,
  listDetailSchema,
  listSummarySchema,
  type CreateItemInput,
  type ListsApiOptions,
  type UpdateItemInput,
} from "@/api/list.types";
import { secureTokenStore } from "@/utils/secure-token";
import ky, { HTTPError } from "ky";
import { z } from "zod";

export type {
  CreateItemInput,
  ListDetail,
  ListSummary,
  ShoppingItem,
  UpdateItemInput
} from "@/api/list.types";
export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function createListsApi({
  baseUrl = process.env.EXPO_PUBLIC_API_URL ?? "http://192.168.18.4:3041",
  tokenStore = secureTokenStore,
  fetch,
}: ListsApiOptions = {}) {
  const http = ky.create({
    prefix: baseUrl,
    timeout: 15000,
    retry: { limit: 0 },
    fetch,
  });
  let tokenPromise: Promise<string> | null = null;

  async function guestToken(): Promise<string> {
    const saved = await tokenStore.get();
    if (saved) return saved;
    const payload = guestSchema.safeParse(await http.post("auth/guest").json());
    if (!payload.success)
      throw new ApiError("INVALID_RESPONSE", "Resposta de sessão inválida.");
    await tokenStore.set(payload.data.deviceToken);
    return payload.data.deviceToken;
  }

  async function ensureToken(): Promise<string> {
    if (!tokenPromise)
      tokenPromise = guestToken().catch((error) => {
        tokenPromise = null;
        throw error;
      });
    return tokenPromise;
  }
  async function request<T>(
    method: "get" | "post" | "patch" | "delete",
    path: string,
    schema: z.ZodType<T> | null,
    body?: unknown,
  ): Promise<T> {
    try {
      const token = await ensureToken();
      const response = await http[method](path, {
        headers: { Authorization: `Bearer ${token}` },
        ...(body === undefined ? {} : { json: body }),
      });

      if (!schema) return undefined as T;

      const parsed = schema.safeParse(await response.json());

      if (!parsed.success)
        throw new ApiError("INVALID_RESPONSE", "Resposta da API inválida.");
      return parsed.data;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof HTTPError) {
        if (error.response.status === 401) {
          tokenPromise = null;
          await tokenStore.remove();
        }
        const body = z
          .object({
            code: z.string().optional(),
            message: z.string().optional(),
          })
          .safeParse(error.data);
        throw new ApiError(
          body.success
            ? (body.data.code ?? `HTTP_${error.response.status}`)
            : `HTTP_${error.response.status}`,
          body.success
            ? (body.data.message ?? "Não foi possível carregar as listas.")
            : "Não foi possível carregar as listas.",
          error.response.status,
        );
      }
      const reason =
        error instanceof Error
          ? `${error.name}: ${error.message}`
          : String(error);
      throw new ApiError(
        "NETWORK_ERROR",
        `Falha de rede em ${baseUrl}: ${reason}`,
      );
    }
  }

  return {
    list: () => request("get", "lists", z.array(listSummarySchema)),
    get: (id: string) =>
      request("get", `lists/${encodeURIComponent(id)}`, listDetailSchema),
    create: (name: string) =>
      request("post", "lists", listSummarySchema, { name }),
    createItem: (listId: string, input: CreateItemInput) =>
      request(
        "post",
        `lists/${encodeURIComponent(listId)}/items`,
        itemSchema,
        input,
      ),
    updateItem: (listId: string, itemId: string, input: UpdateItemInput) =>
      request(
        "patch",
        `lists/${encodeURIComponent(listId)}/items/${encodeURIComponent(itemId)}`,
        itemSchema,
        input,
      ),
    deleteItem: (listId: string, itemId: string) =>
      request<void>(
        "delete",
        `lists/${encodeURIComponent(listId)}/items/${encodeURIComponent(itemId)}`,
        null,
      ),
    finalize: (listId: string) =>
      request(
        "post",
        `lists/${encodeURIComponent(listId)}/finalize`,
        listSummarySchema,
      ),
  };
}
export const listsApi = createListsApi();
