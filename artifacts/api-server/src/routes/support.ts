import { Router, type IRouter } from "express";
import { db, faqsTable, contactTicketsTable } from "@workspace/db";
import {
  ListFaqsResponse,
  SubmitContactBody,
  SubmitContactResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/support/faqs", async (_req, res): Promise<void> => {
  const rows = await db.select().from(faqsTable).orderBy(faqsTable.sortOrder);
  res.json(ListFaqsResponse.parse(rows));
});

router.post("/support/contact", async (req, res): Promise<void> => {
  const parsed = SubmitContactBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const ticketId = `T-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`;
  await db.insert(contactTicketsTable).values({
    ticketId,
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });
  res.json(SubmitContactResponse.parse({ ticketId }));
});

export default router;
