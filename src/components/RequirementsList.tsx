"use client";

import { REQUIREMENTS } from "@/types";
import { FileCheck } from "lucide-react";

export function RequirementsList() {
  return (
    <div className="bg-white rounded-xl shadow-sm border">
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center gap-2">
          <FileCheck className="h-5 w-5 text-green-600" />
          <h3 className="font-semibold text-gray-800">19 Required Documents</h3>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          These documents are validated against tender requirements
        </p>
      </div>
      <div className="divide-y max-h-[500px] overflow-y-auto">
        {REQUIREMENTS.map((req) => (
          <div key={req.sn} className="p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-sm font-medium">
                {req.sn}
              </span>
              <div>
                <h4 className="font-medium text-gray-800">{req.name}</h4>
                <p className="text-sm text-gray-500 mt-0.5">{req.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
