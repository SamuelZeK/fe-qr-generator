import { useState, useEffect } from "react";
import api from "@/lib/api.js";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export default function AdminPanel() {
  const [codes, setCodes] = useState(null);
  const [filter, setFilter] = useState("all");

  const fetchCodes = () => {
    api
      .get(`/admin/qr?type=${filter}`)
      .then((res) => setCodes(res.data.codes))
      .catch(() => setCodes([]));
  };

  useEffect(() => {
    fetchCodes();
  }, [filter]);

  const handleDelete = async (id) => {
    await api.delete(`/admin/qr/${id}`);
    toast.success("Deleted");
    fetchCodes();
  };

  if (codes === null) return <p className="text-gray-500">Loading...</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold">All QR Codes</h1>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="url">URL</SelectItem>
            <SelectItem value="wifi">WiFi</SelectItem>
            <SelectItem value="vcard">vCard</SelectItem>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="sms">SMS</SelectItem>
            <SelectItem value="location">Location</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>User</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Size</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {codes.map((code) => (
            <TableRow key={code._id}>
              <TableCell>
                <Badge variant="outline">{code.type}</Badge>
              </TableCell>
              <TableCell>{code.userId?.name}</TableCell>
              <TableCell>
                {new Date(code.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell>{code.size}px</TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(code._id)}
                >
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
