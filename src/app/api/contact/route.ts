import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().email("Please enter a valid email"),
  subject: z.string().trim().min(3, "Please enter a subject"),
  message: z.string().trim().min(10, "Please write a message of at least 10 characters"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form" },
        { status: 400 }
      );
    }

    await prisma.contactMessage.create({
      data: parsed.data,
    });

    return NextResponse.json(
      { message: "Thank you for writing to us. Our studio replies within 24 hours." },
      { status: 201 }
    );
  } catch (err) {
    console.error("Contact POST error:", err);
    return NextResponse.json({ error: "Could not send message" }, { status: 500 });
  }
}
