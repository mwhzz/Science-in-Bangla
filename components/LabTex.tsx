"use client";
import { createContext, useContext } from "react";
import type { TexId } from "@/lib/lab-tex";
import { Tx } from "./Rich";
const Ctx = createContext<Record<string, string>>({});
/** ল্যাবের ফর্মুলা সার্ভারে তৈরি হয়ে এখান দিয়ে আসে। যে পাতায় ল্যাব বসবে, তাকে labTex(id) দিয়ে মুড়তে হবে */
export const LabTexProvider = ({ value, children }: { value: Record<string, string>; children: React.ReactNode }) => <Ctx value={value}>{children}</Ctx>;
export const LabTex = ({ id }: { id: TexId }) => <Tx html={useContext(Ctx)[id] ?? ""} />;
