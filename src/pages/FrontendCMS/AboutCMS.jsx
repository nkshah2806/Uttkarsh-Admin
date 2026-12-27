import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { BookOpen, Plus, Trash2, Sparkles, Award } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getContent, saveContent, resetContentToDefaults, DEFAULT_CONTENT } from "@/services/contentService";
import { Field, CMSInput, CMSTextarea, CMSPageHeader, StickyBar, CMSLoader } from "./CMSShared";
import { MediaUploader } from "@/components/media-uploader";
import LocalizedText from "@/components/LocalizedText";
import { useTranslatedText } from "@/hooks/useTranslatedText";

const VALUE_ICON_OPTIONS = [
  { value: "Leaf", label: "Leaf (Natural / Herbs)" },
  { value: "ShieldCheck", label: "ShieldCheck (Quality / Trust)" },
  { value: "HeartHandshake", label: "HeartHandshake (Care / Partnership)" },
  { value: "Sparkles", label: "Sparkles (Purity / Excellence)" },
];

export default function AboutCMS() {
  const { t } = useTranslation();
  const [data, setData] = useState(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const phUploadHelp = useTranslatedText(
    "JPG, JPEG, PNG or WebP (max 5MB) — upload from your device",
  );

  useEffect(() => {
    getContent()
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const set = (path, value) => {
    setData((prev) => {
      const next = { ...prev };
      const keys = path.split(".");
      let cursor = next;
      for (let i = 0; i < keys.length - 1; i++) {
        cursor[keys[i]] = { ...(cursor[keys[i]] || {}) };
        cursor = cursor[keys[i]];
      }
      cursor[keys[keys.length - 1]] = value;
      return { ...next };
    });
  };

  // --- Values CRUD ---
  const addValue = () => {
    const nextValues = [
      ...(data.about?.values || []),
      { id: Date.now(), icon: "Leaf", title: "Pure Ingredients", body: "100% authentic Ayurvedic formulations." },
    ];
    set("about.values", nextValues);
  };

  const updateValue = (idx, field, value) => {
    const nextValues = [...(data.about?.values || [])];
    nextValues[idx] = { ...nextValues[idx], [field]: value };
    set("about.values", nextValues);
  };

  const removeValue = (idx) => {
    const nextValues = (data.about?.values || []).filter((_, i) => i !== idx);
    set("about.values", nextValues);
  };

  // --- Certifications CRUD ---
  const addCertification = () => {
    const nextCerts = [
      ...(data.about?.certifications || []),
      { id: Date.now(), title: "GMP Certified", body: "Manufactured under strict Good Manufacturing Practices." },
    ];
    set("about.certifications", nextCerts);
  };

  const updateCertification = (idx, field, value) => {
    const nextCerts = [...(data.about?.certifications || [])];
    nextCerts[idx] = { ...nextCerts[idx], [field]: value };
    set("about.certifications", nextCerts);
  };

  const removeCertification = (idx) => {
    const nextCerts = (data.about?.certifications || []).filter((_, i) => i !== idx);
    set("about.certifications", nextCerts);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveContent(data);
      toast.success(`✅ ${t("cms.liveSiteUpdated")}`);
    } catch {
      toast.error(t("cms.saveContentFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm(t("cms.resetConfirm"))) return;
    const d = await resetContentToDefaults();
    setData(d);
    toast.success(t("cms.contentReset"));
  };

  if (loading) return <CMSLoader />;

  const about = data.about || {};

  return (
    <div className="space-y-6">
      <CMSPageHeader
        icon={BookOpen}
        title={t("cms.secAboutPage", "About Us Page")}
        description={t("cms.secAboutPageDesc", "Manage the About page hero, company story, core values, and certifications.")}
        onSave={handleSave}
        onReset={handleReset}
        saving={saving}
      />

      {/* Section 1: About Hero */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-violet-500" />{" "}
            <LocalizedText value="About Page Hero Banner" />
          </CardTitle>
          <CardDescription>
            <LocalizedText value="Customize the top banner headlines, description, and background image on the About Us page." />
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <Field label={<LocalizedText value="Eyebrow Label" />}>
            <CMSInput
              value={about.eyebrow}
              onChange={(e) => set("about.eyebrow", e.target.value)}
              placeholder="Our Story"
            />
          </Field>
          <div className="hidden md:block" />
          <Field label={<LocalizedText value="Headline Line 1" />}>
            <CMSInput
              value={about.heroTitleLine1}
              onChange={(e) => set("about.heroTitleLine1", e.target.value)}
              placeholder="Progress for every family,"
            />
          </Field>
          <Field label={<LocalizedText value="Headline Line 2 (Gold / Italic)" />}>
            <CMSInput
              value={about.heroTitleLine2}
              onChange={(e) => set("about.heroTitleLine2", e.target.value)}
              placeholder="through the science of Ayurveda."
            />
          </Field>
          <div className="md:col-span-2">
            <Field label={<LocalizedText value="Hero Description" />}>
              <CMSTextarea
                rows={3}
                value={about.heroDescription}
                onChange={(e) => set("about.heroDescription", e.target.value)}
                placeholder="Leave blank to fall back to Mission Paragraph 1"
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <MediaUploader
              label={<LocalizedText value="About Hero Background Image" />}
              value={about.heroImage || ""}
              onUploaded={(ref) => set("about.heroImage", ref)}
              onClear={() => set("about.heroImage", "")}
              folder="about"
              accept="image"
              helpText={phUploadHelp}
            />
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Our Story */}
      <Card>
        <CardHeader>
          <CardTitle>
            <LocalizedText value="Story Section" />
          </CardTitle>
          <CardDescription>
            <LocalizedText value="Edit the heading and story paragraphs displayed in the About story section." />
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field label={<LocalizedText value="Story Section Heading" />}>
            <CMSInput
              value={about.storyTitle}
              onChange={(e) => set("about.storyTitle", e.target.value)}
              placeholder="Rooted in tradition. Driven by purpose."
            />
          </Field>
          <Field label={<LocalizedText value="Story Paragraph 1" />}>
            <CMSTextarea
              rows={4}
              value={about.storyParagraph1}
              onChange={(e) => set("about.storyParagraph1", e.target.value)}
              placeholder={data.mission?.paragraph1 || "Enter the first story paragraph (leave blank to reuse Mission Paragraph 1)..."}
            />
          </Field>
          <Field label={<LocalizedText value="Story Paragraph 2" />}>
            <CMSTextarea
              rows={4}
              value={about.storyParagraph2}
              onChange={(e) => set("about.storyParagraph2", e.target.value)}
              placeholder={data.mission?.paragraph2 || "Enter the second story paragraph (leave blank to reuse Mission Paragraph 2)..."}
            />
          </Field>
        </CardContent>
      </Card>

      {/* Section 3: Our Values (CRUD) */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-500" />{" "}
                <LocalizedText value="Our Values" />
              </CardTitle>
              <CardDescription>
                <LocalizedText value="Add, edit, or delete core values cards displayed on the About Us page." />
              </CardDescription>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={addValue} className="gap-1.5 text-xs shrink-0">
              <Plus className="h-3.5 w-3.5" /> <LocalizedText value="Add Value" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label={<LocalizedText value="Values Eyebrow Label" />}>
              <CMSInput
                value={about.valuesBadge}
                onChange={(e) => set("about.valuesBadge", e.target.value)}
                placeholder="What we stand for"
              />
            </Field>
            <Field label={<LocalizedText value="Values Section Title" />}>
              <CMSInput
                value={about.valuesTitle}
                onChange={(e) => set("about.valuesTitle", e.target.value)}
                placeholder="Our values"
              />
            </Field>
          </div>

          {(about.values || []).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6 border rounded-xl border-dashed">
              <LocalizedText value="No values added yet. Click 'Add Value' to create one." />
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {(about.values || []).map((val, idx) => (
                <div key={val.id || idx} className="rounded-2xl border border-border bg-muted/40 p-4 space-y-3 relative">
                  <button
                    type="button"
                    onClick={() => removeValue(idx)}
                    className="absolute top-3 right-3 p-1 rounded-full text-destructive hover:bg-destructive/10 transition"
                    title="Delete value"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <p className="text-xs font-bold text-muted-foreground uppercase">
                    <LocalizedText value={`Value #${idx + 1}`} />
                  </p>
                  <Field label={<LocalizedText value="Icon" />}>
                    <select
                      value={val.icon || "Leaf"}
                      onChange={(e) => updateValue(idx, "icon", e.target.value)}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-violet-500"
                    >
                      {VALUE_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={<LocalizedText value="Title" />}>
                    <CMSInput
                      value={val.title}
                      onChange={(e) => updateValue(idx, "title", e.target.value)}
                    />
                  </Field>
                  <Field label={<LocalizedText value="Description" />}>
                    <CMSTextarea
                      rows={2}
                      value={val.body}
                      onChange={(e) => updateValue(idx, "body", e.target.value)}
                    />
                  </Field>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section 4: Certifications (CRUD) */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-500" />{" "}
                <LocalizedText value="Certifications & Quality Standards" />
              </CardTitle>
              <CardDescription>
                <LocalizedText value="Manage the certifications section image, headings, and individual certification items." />
              </CardDescription>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={addCertification} className="gap-1.5 text-xs shrink-0">
              <Plus className="h-3.5 w-3.5" /> <LocalizedText value="Add Certification" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label={<LocalizedText value="Certifications Eyebrow Label" />}>
              <CMSInput
                value={about.certificationsBadge}
                onChange={(e) => set("about.certificationsBadge", e.target.value)}
                placeholder="Certifications"
              />
            </Field>
            <Field label={<LocalizedText value="Certifications Section Title" />}>
              <CMSInput
                value={about.certificationsTitle}
                onChange={(e) => set("about.certificationsTitle", e.target.value)}
                placeholder="Trusted, tested and traceable."
              />
            </Field>
            <div className="md:col-span-2">
              <MediaUploader
                label={<LocalizedText value="Certifications Side Image (Optional)" />}
                value={about.certificationsImage || ""}
                onUploaded={(ref) => set("about.certificationsImage", ref)}
                onClear={() => set("about.certificationsImage", "")}
                folder="about"
                accept="image"
                helpText={phUploadHelp}
              />
            </div>
          </div>

          {(about.certifications || []).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6 border rounded-xl border-dashed">
              <LocalizedText value="No certifications added yet. Click 'Add Certification' to create one." />
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {(about.certifications || []).map((cert, idx) => (
                <div key={cert.id || idx} className="rounded-2xl border border-border bg-muted/40 p-4 space-y-3 relative">
                  <button
                    type="button"
                    onClick={() => removeCertification(idx)}
                    className="absolute top-3 right-3 p-1 rounded-full text-destructive hover:bg-destructive/10 transition"
                    title="Delete certification"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <p className="text-xs font-bold text-muted-foreground uppercase">
                    <LocalizedText value={`Certification #${idx + 1}`} />
                  </p>
                  <Field label={<LocalizedText value="Title" />}>
                    <CMSInput
                      value={cert.title}
                      onChange={(e) => updateCertification(idx, "title", e.target.value)}
                    />
                  </Field>
                  <Field label={<LocalizedText value="Description" />}>
                    <CMSTextarea
                      rows={2}
                      value={cert.body}
                      onChange={(e) => updateCertification(idx, "body", e.target.value)}
                    />
                  </Field>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <StickyBar onSave={handleSave} saving={saving} />
    </div>
  );
}
