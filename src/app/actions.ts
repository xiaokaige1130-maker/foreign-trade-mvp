"use server";

import {
  ContentPostStatus,
  CustomerLevel,
  FollowupStatus,
  TaskStatus,
  TaskType,
} from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAiProvider } from "@/lib/ai";
import { prisma } from "@/lib/db";
import { generateQuotationNo, parseTags } from "@/lib/utils";

function asString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function optionalString(value: FormDataEntryValue | null) {
  const resolved = asString(value);
  return resolved || null;
}

function optionalDate(value: FormDataEntryValue | null) {
  const resolved = asString(value);
  return resolved ? new Date(resolved) : null;
}

function toDecimal(value: FormDataEntryValue | null, fallback = 0) {
  const resolved = Number(asString(value));
  return Number.isFinite(resolved) ? resolved : fallback;
}

function toInt(value: FormDataEntryValue | null, fallback = 1) {
  const resolved = Number.parseInt(asString(value), 10);
  return Number.isFinite(resolved) ? resolved : fallback;
}

export async function createCustomer(formData: FormData) {
  await prisma.customer.create({
    data: {
      companyName: asString(formData.get("companyName")),
      contactName: asString(formData.get("contactName")),
      country: asString(formData.get("country")),
      phone: optionalString(formData.get("phone")),
      email: optionalString(formData.get("email")),
      platformSource: optionalString(formData.get("platformSource")),
      mainProducts: optionalString(formData.get("mainProducts")),
      customerLevel: (asString(formData.get("customerLevel")) || "B") as CustomerLevel,
      followupStatus: (asString(formData.get("followupStatus")) || "NEW") as FollowupStatus,
      tags: parseTags(asString(formData.get("tags"))),
      notes: optionalString(formData.get("notes")),
    },
  });

  revalidatePath("/");
  revalidatePath("/customers");
  redirect("/customers");
}

export async function updateCustomer(formData: FormData) {
  const id = asString(formData.get("id"));

  await prisma.customer.update({
    where: { id },
    data: {
      companyName: asString(formData.get("companyName")),
      contactName: asString(formData.get("contactName")),
      country: asString(formData.get("country")),
      phone: optionalString(formData.get("phone")),
      email: optionalString(formData.get("email")),
      platformSource: optionalString(formData.get("platformSource")),
      mainProducts: optionalString(formData.get("mainProducts")),
      customerLevel: (asString(formData.get("customerLevel")) || "B") as CustomerLevel,
      followupStatus: (asString(formData.get("followupStatus")) || "NEW") as FollowupStatus,
      tags: parseTags(asString(formData.get("tags"))),
      notes: optionalString(formData.get("notes")),
    },
  });

  revalidatePath("/customers");
  redirect("/customers");
}

export async function deleteCustomer(formData: FormData) {
  const id = asString(formData.get("id"));
  await prisma.customer.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/customers");
  redirect("/customers");
}

export async function createFollowup(formData: FormData) {
  const customerId = asString(formData.get("customerId"));
  const nextFollowupAt = optionalDate(formData.get("nextFollowupAt"));

  const followup = await prisma.customerFollowup.create({
    data: {
      customerId,
      occurredAt: optionalDate(formData.get("occurredAt")) || new Date(),
      communicationVia: asString(formData.get("communicationVia")),
      summary: asString(formData.get("summary")),
      nextFollowupAt,
    },
  });

  if (nextFollowupAt) {
    await prisma.task.create({
      data: {
        title: `跟进 ${asString(formData.get("customerName")) || "客户"}`,
        description: asString(formData.get("summary")),
        dueAt: nextFollowupAt,
        type: TaskType.FOLLOWUP,
        status: TaskStatus.TODO,
        customerId,
        followupId: followup.id,
      },
    });
  }

  revalidatePath("/");
  revalidatePath("/customers");
  revalidatePath("/tasks");
  redirect("/customers");
}

export async function createProduct(formData: FormData) {
  await prisma.product.create({
    data: {
      name: asString(formData.get("name")),
      model: asString(formData.get("model")),
      specification: optionalString(formData.get("specification")),
      moq: optionalString(formData.get("moq")),
      price: toDecimal(formData.get("price")),
      packaging: optionalString(formData.get("packaging")),
      leadTime: optionalString(formData.get("leadTime")),
      notes: optionalString(formData.get("notes")),
    },
  });

  revalidatePath("/");
  revalidatePath("/products");
  redirect("/products");
}

export async function updateProduct(formData: FormData) {
  const id = asString(formData.get("id"));

  await prisma.product.update({
    where: { id },
    data: {
      name: asString(formData.get("name")),
      model: asString(formData.get("model")),
      specification: optionalString(formData.get("specification")),
      moq: optionalString(formData.get("moq")),
      price: toDecimal(formData.get("price")),
      packaging: optionalString(formData.get("packaging")),
      leadTime: optionalString(formData.get("leadTime")),
      notes: optionalString(formData.get("notes")),
    },
  });

  revalidatePath("/products");
  redirect("/products");
}

export async function deleteProduct(formData: FormData) {
  const id = asString(formData.get("id"));
  await prisma.product.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/products");
  redirect("/products");
}

export async function createQuotation(formData: FormData) {
  const customerId = asString(formData.get("customerId"));
  const productIds = formData.getAll("productId").map((value) => asString(value)).filter(Boolean);
  const quantities = formData.getAll("quantity");
  const unitPrices = formData.getAll("unitPrice");
  const remarks = formData.getAll("remark");

  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) {
    throw new Error("Customer not found");
  }

  const items = productIds.map((productId, index) => ({
    productId,
    quantity: toInt(quantities[index] ?? null, 1),
    unitPrice: toDecimal(unitPrices[index] ?? null, 0),
    remark: optionalString(remarks[index] ?? null),
  }));

  const productRecords = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });

  const introMessage = `尊敬的 ${customer.contactName}，您好！感谢您的咨询，以下是根据您当前需求整理的报价方案，供您参考。`;
  const emailBody = `尊敬的 ${customer.contactName}，\n\n感谢您对我司产品的关注。我们已根据当前询盘整理报价内容，供您参考。您可查看下方产品明细、价格、起订量与交期信息。若您对包装、品牌定制、运输方式或付款条款有进一步要求，我们可继续配合调整。\n\n期待您的反馈。\n\n此致\n敬礼`;

  await prisma.quotation.create({
    data: {
      quotationNo: asString(formData.get("quotationNo")) || generateQuotationNo(),
      customerId,
      userId: optionalString(formData.get("userId")),
      currency: asString(formData.get("currency")) || "USD",
      validUntil: optionalDate(formData.get("validUntil")),
      introMessage,
      emailBody,
      terms: optionalString(formData.get("terms")) || "FOB China port. 30% deposit, 70% balance before shipment.",
      items: {
        create: items,
      },
    },
  });

  await prisma.customer.update({
    where: { id: customerId },
    data: {
      followupStatus: FollowupStatus.QUOTED,
    },
  });

  await prisma.task.create({
    data: {
      title: `报价已发送：${customer.companyName}`,
      description: `产品：${productRecords.map((product) => product.name).join(", ")}`,
      dueAt: optionalDate(formData.get("validUntil")),
      type: TaskType.QUOTATION,
      status: TaskStatus.TODO,
      customerId,
    },
  });

  revalidatePath("/");
  revalidatePath("/quotations");
  revalidatePath("/customers");
  revalidatePath("/tasks");
  redirect("/quotations");
}

export async function createContentPost(formData: FormData) {
  const ai = getAiProvider();
  const title = asString(formData.get("title"));
  const productFocus = asString(formData.get("productFocus"));
  const brief = asString(formData.get("brief"));
  const generated = await ai.generateSocialCopies({
    productName: productFocus,
    brief,
  });

  await prisma.contentPost.create({
    data: {
      title,
      productFocus,
      audience: optionalString(formData.get("audience")),
      brief,
      facebookCopy: generated.facebook,
      instagramCopy: generated.instagram,
      xCopy: generated.x,
      status: (asString(formData.get("status")) || "DRAFT") as ContentPostStatus,
      scheduledAt: optionalDate(formData.get("scheduledAt")),
      userId: optionalString(formData.get("userId")),
      apiPayload: {
        facebook: { endpoint: "/api/integrations/facebook/publish", enabled: false },
        instagram: { endpoint: "/api/integrations/instagram/publish", enabled: false },
        x: { endpoint: "/api/integrations/x/publish", enabled: false },
      },
    },
  });

  revalidatePath("/");
  revalidatePath("/content");
  redirect("/content");
}

export async function createTask(formData: FormData) {
  await prisma.task.create({
    data: {
      title: asString(formData.get("title")),
      description: optionalString(formData.get("description")),
      dueAt: optionalDate(formData.get("dueAt")),
      status: (asString(formData.get("status")) || "TODO") as TaskStatus,
      type: (asString(formData.get("type")) || "GENERAL") as TaskType,
      customerId: optionalString(formData.get("customerId")),
      quotationId: optionalString(formData.get("quotationId")),
      userId: optionalString(formData.get("userId")),
    },
  });

  revalidatePath("/");
  revalidatePath("/tasks");
  redirect("/tasks");
}

export async function updateTaskStatus(formData: FormData) {
  const id = asString(formData.get("id"));
  const status = asString(formData.get("status")) as TaskStatus;

  await prisma.task.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/");
  revalidatePath("/tasks");
  redirect("/tasks");
}

export async function generateAiDraft(
  _previousState: { subject: string; message: string; summary: string },
  formData: FormData,
) {
  const ai = getAiProvider();
  const kind = asString(formData.get("kind"));
  const input = {
    customerName: asString(formData.get("customerName")),
    companyName: asString(formData.get("companyName")),
    country: asString(formData.get("country")),
    productName: asString(formData.get("productName")),
    productModel: asString(formData.get("productModel")),
    highlights: parseTags(asString(formData.get("highlights"))),
    intent: asString(formData.get("intent")),
    brief: asString(formData.get("brief")),
  };

  const result =
    kind === "followup"
      ? await ai.generateFollowupMessage(input)
      : kind === "summary"
        ? await ai.generateIntentSummary(input)
        : await ai.generateDevelopmentLetter(input);

  return result;
}
