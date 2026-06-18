import {
  Context,
  isHttpError,
  Status,
} from "https://deno.land/x/oak/mod.ts";
import {HEADERS, QBIN_ENV} from "../config/constants.ts";
import { PasteError } from "../utils/response.ts";


export async function errorMiddleware(
  ctx: Context,
  next: () => Promise<unknown>,
) {
  try {
    await next();
  } catch (err) {
    let status: Status;
    let message: string;
    let stack: string | undefined;

    if (err instanceof PasteError) {
      status = err.status as Status;
      message = err.message;
      stack = err.stack;
    } else if (isHttpError(err)) {
      status = err.status;
      message = err.message;
      stack = err.stack;
    } else if (err instanceof Error) {
      status = Status.InternalServerError;
      message = err.message;
      stack = err.stack;
    } else {
      status = Status.InternalServerError;
      message = String(err ?? "Unknown error");
      stack = undefined;
    }

    const isClientErr = status >= 400 && status < 500;

    const logMsg = `${ctx.request.method} ${ctx.request.url} -> ${status}`;
    if (isClientErr) {
      console.warn(logMsg, "-", message);
    } else {
      console.error(logMsg, "\n", stack || message);
    }

    ctx.response.status = status;
    ctx.response.headers.set(
      "Content-Type",
      HEADERS.JSON["Content-Type"],
    );

    ctx.response.body = {
      code: status,
      message: isClientErr
        ? message
        : QBIN_ENV === "dev"
        ? message
        : "内部服务器错误",
      ...(QBIN_ENV === "dev" && !isClientErr && stack ? { stack } : {}),
    };
  }
}
