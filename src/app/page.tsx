"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Cpu, Database, Code } from "lucide-react";
import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";

export default function Page() {
  const tools = [
    { title: "Convert PDF to Text", url: "pdf-to-text", icon: FileText },
  ];

  return (
    <>
    <div className="min-h-screen text-foreground">
      <div className="container mx-auto max-w-6xl">
        
        <div className="p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold">Leght Tools</h1>
            <p className="text-muted-foreground max-w-2xl">
              Leght Tools is a suite of utilities designed to help developers
              interact with APIs, process files, and manage data efficiently.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {tools.map((tool) => (
              <Link key={tool.title} href={tool.url}>
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader className="flex flex-col items-center space-y-2">
                    <tool.icon className="w-10 h-10 text-primary" />
                    <CardTitle className="text-center">{tool.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-center text-sm text-muted-foreground">
                      Description for {tool.title}.
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
