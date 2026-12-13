import { useState, useEffect } from "react";
import api from "@/lib/api.js";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Trash2, QrCode } from "lucide-react";
import { toast } from "sonner";

const TYPE_COLORS = {
  url: "default",
  wifi: "secondary",
  vcard: "outline",
  email: "secondary",
  sms: "outline",
  location: "default",
};

export default function History() {
  const [codes, setCodes] = useState(null);

  const fetchCodes = () => {
    api
      .get("/qr")
      .then((res) => setCodes(res.data))
      .catch(() => {
        setCodes([]);
      });
  };

  useEffect(() => {
    fetchCodes();
  }, []);

  const handleDelete = async (id) => {
    await api.delete(`/qr/${id}`);
    toast.success("Deleted");
    fetchCodes();
  };

  const handleDownload = async (id) => {
    console.log("download");
    const token = localStorage.getItem("token");
    const response = await api.get(`/qr/${id}/download`, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `qr-${id}.png`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  if (codes === null) {
    return (
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    );
  }

  if (codes.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No QR codes yet</EmptyTitle>
          <EmptyDescription>
            Generate your first QR code from the home page.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {codes.map((code) => (
        <Card key={code._id} className="group">
          <CardContent className="p-4">
            <div className="h-32 bg-gray-50 rounded flex items-center justify-center mb-3 overflow-hidden">
              <img
                src={`/files/qr/${code.fileName}`}
                alt=""
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <div className="flex items-center justify-between">
              <Badge variant={TYPE_COLORS[code.type]}>
                {code.type.toUpperCase()}
              </Badge>
              <span className="text-xs text-gray-400">
                {new Date(code.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => handleDownload(code._id)}
              >
                <Download className="h-3 w-3 mr-1" /> Download
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDelete(code._id)}
              >
                <Trash2 className="h-3 w-3 text-red-500" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
