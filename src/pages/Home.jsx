import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api.js";
import { buildEncodedString } from "@/lib/encode.js";
import LivePreview from "@/components/shared/LivePreview.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Download, Loader2 } from "lucide-react";

const TYPES = [
  { value: "url", label: "URL" },
  { value: "wifi", label: "WiFi" },
  { value: "vcard", label: "vCard (Contact)" },
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "location", label: "Location" },
];

const DEFAULT_DATA = {
  url: { url: "" },
  wifi: { ssid: "", password: "", security: "WPA", hidden: false },
  vcard: {
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    company: "",
    title: "",
  },
  email: { address: "", subject: "", body: "" },
  sms: { phone: "", message: "" },
  location: { lat: "", lng: "" },
};
let fgColor = "#000000";
let bgColor = "#ffffff";

export default function Home() {
  const navigate = useNavigate();
  const [type, setType] = useState("url");
  const [data, setData] = useState(DEFAULT_DATA.url);
  const [transparent, setTransparent] = useState(false);
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(2);
  const [level, setLevel] = useState("M");
  const [logoFile, setLogoFile] = useState(null);
  const [logoSrc, setLogoSrc] = useState(null);
  const [generating, setGenerating] = useState(false);

  const handleTypeChange = (newType) => {
    setType(newType);
    setData(DEFAULT_DATA[newType]);
  };

  const setField = (field, value) => {
    setData((d) => ({ ...d, [field]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoSrc(URL.createObjectURL(file));
      setLevel("H"); // auto-raise EC when logo present
    }
  };

  const encoded = buildEncodedString(type, data);

  const changeFgColor = (color) => {
    fgColor = color;
    document.documentElement.style.setProperty("--qr-fg", fgColor);
  };

  const changeBgColor = (color) => {
    bgColor = color;
    document.documentElement.style.setProperty("--qr-bg", bgColor);
  };

  const handleGenerate = async () => {
    if (!encoded) {
      toast.error("Fill in the required fields first");
      return;
    }
    setGenerating(true);
    try {
      const formData = new FormData();
      formData.append("type", type);
      formData.append("data", JSON.stringify(data));
      formData.append("fgColor", fgColor);
      formData.append("bgColor", bgColor);
      formData.append("transparent", transparent);
      formData.append("size", size);
      formData.append("margin", margin);
      formData.append("errorCorrection", level);
      if (logoFile) formData.append("logo", logoFile);
      console.log("before sending");
      await api.post("/qr", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      console.log("after sending");
      toast.success("QR code generated!");
      navigate("/history");
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.error || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Left: Form */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Content Type</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={type} onValueChange={handleTypeChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {type === "url" && (
              <div>
                <Label>URL</Label>
                <Input
                  value={data.url}
                  onChange={(e) => setField("url", e.target.value)}
                  placeholder="https://example.com"
                />
              </div>
            )}
            {type === "wifi" && (
              <>
                <div>
                  <Label>Network Name (SSID)</Label>
                  <Input
                    value={data.ssid}
                    onChange={(e) => setField("ssid", e.target.value)}
                    placeholder="MyWiFi"
                  />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input
                    value={data.password}
                    onChange={(e) => setField("password", e.target.value)}
                    placeholder="password123"
                  />
                </div>
                <div>
                  <Label>Security</Label>
                  <Select
                    value={data.security}
                    onValueChange={(v) => setField("security", v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WPA">WPA/WPA2</SelectItem>
                      <SelectItem value="WEP">WEP</SelectItem>
                      <SelectItem value="nopass">None</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={data.hidden}
                    onChange={(e) => setField("hidden", e.target.checked)}
                  />
                  Hidden network
                </label>
              </>
            )}
            {type === "vcard" && (
              <>
                <div>
                  <Label>First Name</Label>
                  <Input
                    value={data.firstName}
                    onChange={(e) => setField("firstName", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Last Name</Label>
                  <Input
                    value={data.lastName}
                    onChange={(e) => setField("lastName", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    value={data.phone}
                    onChange={(e) => setField("phone", e.target.value)}
                    placeholder="+1234567890"
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    value={data.email}
                    onChange={(e) => setField("email", e.target.value)}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <Label>Company</Label>
                  <Input
                    value={data.company}
                    onChange={(e) => setField("company", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Job Title</Label>
                  <Input
                    value={data.title}
                    onChange={(e) => setField("title", e.target.value)}
                  />
                </div>
              </>
            )}
            {type === "email" && (
              <>
                <div>
                  <Label>Email Address</Label>
                  <Input
                    value={data.address}
                    onChange={(e) => setField("address", e.target.value)}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <Label>Subject</Label>
                  <Input
                    value={data.subject}
                    onChange={(e) => setField("subject", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Body</Label>
                  <Textarea
                    value={data.body}
                    onChange={(e) => setField("body", e.target.value)}
                    rows={3}
                  />
                </div>
              </>
            )}
            {type === "sms" && (
              <>
                <div>
                  <Label>Phone Number</Label>
                  <Input
                    value={data.phone}
                    onChange={(e) => setField("phone", e.target.value)}
                    placeholder="+1234567890"
                  />
                </div>
                <div>
                  <Label>Message</Label>
                  <Textarea
                    value={data.message}
                    onChange={(e) => setField("message", e.target.value)}
                    rows={3}
                  />
                </div>
              </>
            )}
            {type === "location" && (
              <>
                <div>
                  <Label>Latitude</Label>
                  <Input
                    value={data.lat}
                    onChange={(e) => setField("lat", e.target.value)}
                    placeholder="40.7128"
                  />
                </div>
                <div>
                  <Label>Longitude</Label>
                  <Input
                    value={data.lng}
                    onChange={(e) => setField("lng", e.target.value)}
                    placeholder="-74.0060"
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Customization</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Foreground</Label>
                <input
                  type="color"
                  // value={fgColor}
                  // onChange={(e) => {
                  //   console.log("changed fg color");
                  //   setFgColor(e.target.value);
                  // }}
                  onChange={(e) => {
                    console.log("changed fg color");
                    changeFgColor(e.target.value);
                  }}
                  defaultValue="#333444"
                  // value={fgDraft}
                  // onChange={(e) => {
                  //   console.log("changed fg draft");
                  //   setFgDraft(e.target.value);
                  // }}
                  // onMouseUp={(e) => {
                  //   console.log("mouse up fg color");
                  //   setFgColor(e.target.value);
                  // }}
                  // onTouchEnd={(e) => {
                  //   console.log("fg color touch end");
                  //   setFgColor(e.target.value);
                  // }}
                  // onBlur={(e) => {
                  //   console.log("fg color blur");
                  //   setFgColor(e.target.value);
                  // }}
                  className="w-full h-10 rounded cursor-pointer"
                />
              </div>
              <div>
                <Label>Background</Label>
                <input
                  type="color"
                  // value={bgDraft}
                  onChange={(e) => changeBgColor(e.target.value)}
                  // onChange={(e) => setBgDraft(e.target.value)}
                  // onMouseUp={(e) => setBgColor(e.target.value)}
                  // onTouchEnd={(e) => setBgColor(e.target.value)}
                  // onBlur={(e) => setBgColor(e.target.value)}
                  className="w-full h-10 rounded cursor-pointer"
                  disabled={transparent}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={transparent}
                onChange={(e) => setTransparent(e.target.checked)}
              />
              Transparent background
            </label>
            <div>
              <Label>Size: {size}px</Label>
              <input
                type="range"
                min="256"
                max="1024"
                step="128"
                value={size}
                onChange={(e) => setSize(parseInt(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <Label>Margin: {margin}</Label>
              <input
                type="range"
                min="0"
                max="10"
                value={margin}
                onChange={(e) => setMargin(parseInt(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <Label>Error Correction</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="L">L — Low (7%)</SelectItem>
                  <SelectItem value="M">M — Medium (15%)</SelectItem>
                  <SelectItem value="Q">Q — Quartile (25%)</SelectItem>
                  <SelectItem value="H">H — High (30%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Logo (optional)</Label>
              <Input type="file" accept="image/*" onChange={handleLogoUpload} />
              {logoSrc && (
                <p className="text-xs text-gray-500 mt-1">
                  Logo added — error correction set to H
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={handleGenerate}
          disabled={generating}
          className="w-full h-12 text-base"
        >
          {generating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" /> Generating...
            </>
          ) : (
            "Generate & Save"
          )}
        </Button>
      </div>

      {/* Right: Live Preview */}
      <div className="sticky top-20">
        <LivePreview
          encoded={encoded}
          transparent={transparent}
          size={200}
          margin={margin}
          level={level}
          logoSrc={logoSrc}
        />
        <p className="text-xs text-gray-400 mt-3 text-center">
          Live preview — updates as you type
        </p>
      </div>
    </div>
  );
}
