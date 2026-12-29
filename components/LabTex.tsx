"use client";
import { createContext, useContext } from "react";
import { Tx } from "./Rich";
const Ctx = createContext<Record<string, string>>({});
/** ল্যাবের ফর্মুলা সার্ভারে তৈরি হয়ে এখান দিয়ে আসে */
export const LabTexProvider = ({ value, children }: { value: Record<string, string>; children: React.ReactNode }) => <Ctx value={value}>{children}</Ctx>;
export const LabTex = ({ id }: { id: string }) => <Tx html={useContext(Ctx)[id] ?? ""} />;
