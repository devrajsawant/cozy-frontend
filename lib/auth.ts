export type Customer = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  status: string;
  email_verified: boolean;
};

export type CustomerSession = {
  token: string;
  user: Customer;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = LoginInput & {
  first_name: string;
  last_name: string;
  phone: string;
};

async function authRequest(
  action: "login" | "register",
  input: LoginInput | RegisterInput,
  signal?: AbortSignal,
) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl)
    throw new Error("The service is unavailable. Please try again later.");

  let response: Response;
  try {
    response = await fetch(
      `${baseUrl.replace(/\/$/, "")}/auth/v1/customer/${action}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        signal,
      },
    );
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(
      "Unable to connect. Please check your connection and try again.",
    );
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(
      typeof result?.message === "string"
        ? result.message
        : "Something went wrong. Please try again.",
    );
  }
  return result;
}

export async function registerCustomer(
  input: RegisterInput,
  signal?: AbortSignal,
) {
  await authRequest("register", input, signal);
}

export async function loginCustomer(
  input: LoginInput,
  signal?: AbortSignal,
): Promise<CustomerSession> {
  const result = await authRequest("login", input, signal);
  if (
    typeof result.data?.token !== "string" ||
    !result.data.token ||
    typeof result.data.user?.id !== "string" ||
    typeof result.data.user?.first_name !== "string"
  ) {
    throw new Error("We couldn’t complete sign in. Please try again.");
  }
  return result.data;
}
