import { NextResponse } from "next/server";

const DEFAULT_SERVER_BASE_URL = "http://localhost:7600";

async function forwardRequest(request, params) {
  const path = params.path?.join("/") || "";
  const baseUrl = process.env.SERVER_API_URL || DEFAULT_SERVER_BASE_URL;
  const incomingUrl = new URL(request.url);
  const targetUrl = new URL(`${baseUrl}/${path}`);

  targetUrl.search = incomingUrl.search;

  const headers = new Headers(request.headers);
  headers.delete("host");

  const bodyAllowed = request.method !== "GET" && request.method !== "HEAD";
  const response = await fetch(targetUrl.toString(), {
    method: request.method,
    headers,
    body: bodyAllowed ? await request.text() : undefined,
    cache: "no-store",
  });

  const responseBody = await response.text();
  const responseHeaders = new Headers(response.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");

  return new NextResponse(responseBody, {
    status: response.status,
    headers: responseHeaders,
  });
}

export async function GET(request, { params }) {
  return forwardRequest(request, params);
}

export async function POST(request, { params }) {
  return forwardRequest(request, params);
}

export async function PUT(request, { params }) {
  return forwardRequest(request, params);
}

export async function PATCH(request, { params }) {
  return forwardRequest(request, params);
}

export async function DELETE(request, { params }) {
  return forwardRequest(request, params);
}
