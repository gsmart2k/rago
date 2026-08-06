"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import {
  Field,
  TextInput,
  TextArea,
  Select,
  Toggle,
  Checkbox,
  PrimaryButton,
  SecondaryButton,
} from "@/components/admin/ui/form-fields";
import { RichTextEditor } from "@/components/admin/ui/rich-text-editor";
import { ImageUploader } from "@/components/admin/ui/image-uploader";
import { TagInput, PillSelect } from "./tag-input";
import {
  STYLE_OPTIONS,
  STRAP_TYPE_OPTIONS,
  MOVEMENT_OPTIONS,
  BG_TONE_OPTIONS,
  STATUS_OPTIONS,
} from "@/lib/admin/enum-maps";
import { slugify } from "@/lib/admin/slug";
import { createProduct, updateProduct } from "@/app/admin/products/actions";
import type { ProductFormInput } from "@/app/admin/products/actions";

const productSchema = z.object({
  name: z.string().min(2, "Name is required"),
  brandId: z.string().min(1, "Brand is required"),
  sku: z.string().min(2, "SKU is required"),
  priceAmount: z.number().positive("Price must be greater than 0"),
  categoryIds: z.array(z.string()).min(1, "Select at least one category"),
  metal: z.string().min(1, "Required"),
  caseMaterial: z.string().min(1, "Required"),
  caseSize: z.string().min(1, "Required"),
  dialColor: z.string().min(1, "Required"),
  strapColor: z.string().min(1, "Required"),
  waterResistance: z.string().min(1, "Required"),
  description: z.string().min(10, "Description is too short"),
  craftsmanship: z.string().min(1, "Required"),
  materials: z.string().min(1, "Required"),
});

interface RefOption {
  id: string;
  name: string;
}

interface ProductFormProps {
  mode: "create" | "edit";
  productId?: string;
  initial: ProductFormInput;
  brands: RefOption[];
  categories: RefOption[];
  collections: RefOption[];
}

export function ProductForm({ mode, productId, initial, brands, categories, collections }: ProductFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormInput>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function set<K extends keyof ProductFormInput>(key: K, value: ProductFormInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const validate = (): boolean => {
    const result = productSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) fieldErrors[String(issue.path[0])] = issue.message;
      setErrors(fieldErrors);
      toast.error("Please fix the highlighted fields.");
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (mode === "create") {
        const result = await createProduct(form);
        if (result && "error" in result) {
          toast.error(result.error);
          setSaving(false);
        }
        // On success createProduct redirects server-side.
      } else {
        const result = await updateProduct(productId!, form);
        if ("error" in result) {
          toast.error(result.error);
          setSaving(false);
          return;
        }
        toast.success("Product updated");
        setSaving(false);
        router.refresh();
      }
    } catch {
      toast.error("Something went wrong saving this product.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-ink">{mode === "create" ? "New Product" : form.name || "Edit Product"}</h1>
          {mode === "edit" && <p className="text-xs text-gray-soft mt-1">SKU: {form.sku}</p>}
        </div>
        <div className="flex items-center gap-3">
          <SecondaryButton type="button" onClick={() => router.push("/admin/products")}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save Product"}
          </PrimaryButton>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <SectionCard title="Basic Information">
            <Field label="Product Name" required error={errors.name}>
              <TextInput value={form.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <Field label="Slug" hint={`Auto-generated as "${slugify(form.name || "")}" if left blank`}>
              <TextInput value={form.slug} onChange={(e) => set("slug", e.target.value)} />
            </Field>
            <Field label="Description" required error={errors.description}>
              <RichTextEditor value={form.description} onChange={(html) => set("description", html)} placeholder="Describe the piece…" />
            </Field>
            <Field label="Craftsmanship" required error={errors.craftsmanship}>
              <TextArea rows={3} value={form.craftsmanship} onChange={(e) => set("craftsmanship", e.target.value)} />
            </Field>
            <Field label="Materials" required error={errors.materials}>
              <TextArea rows={2} value={form.materials} onChange={(e) => set("materials", e.target.value)} />
            </Field>
            <Field label="Personality Tags" hint="Press Enter to add a tag">
              <TagInput values={form.personality} onChange={(v) => set("personality", v)} placeholder="e.g. Confident, Refined" />
            </Field>
            <Field label="Perfect For" hint="Press Enter to add a tag">
              <TagInput values={form.perfectFor} onChange={(v) => set("perfectFor", v)} placeholder="e.g. Business Meetings" />
            </Field>
          </SectionCard>

          <SectionCard title="Specifications">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Metal" required error={errors.metal}>
                <TextInput value={form.metal} onChange={(e) => set("metal", e.target.value)} placeholder="Champagne Gold" />
              </Field>
              <Field label="Case Material" required error={errors.caseMaterial}>
                <TextInput value={form.caseMaterial} onChange={(e) => set("caseMaterial", e.target.value)} />
              </Field>
              <Field label="Case Size" required error={errors.caseSize}>
                <TextInput value={form.caseSize} onChange={(e) => set("caseSize", e.target.value)} placeholder="40mm" />
              </Field>
              <Field label="Dial Color" required error={errors.dialColor}>
                <TextInput value={form.dialColor} onChange={(e) => set("dialColor", e.target.value)} />
              </Field>
              <Field label="Strap Color" required error={errors.strapColor}>
                <TextInput value={form.strapColor} onChange={(e) => set("strapColor", e.target.value)} />
              </Field>
              <Field label="Water Resistance" required error={errors.waterResistance}>
                <TextInput value={form.waterResistance} onChange={(e) => set("waterResistance", e.target.value)} placeholder="50m" />
              </Field>
            </div>

            <Field label="Strap Type">
              <PillSelect options={[...STRAP_TYPE_OPTIONS]} values={[form.strapType]} onChange={(v) => set("strapType", v[0])} multi={false} />
            </Field>
            <Field label="Movement">
              <PillSelect options={[...MOVEMENT_OPTIONS]} values={[form.movement]} onChange={(v) => set("movement", v[0])} multi={false} />
            </Field>
            <Field label="Style Tags">
              <PillSelect options={[...STYLE_OPTIONS]} values={form.styleTags} onChange={(v) => set("styleTags", v)} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Accent Color" hint="Hex color for the placeholder art">
                <TextInput value={form.accentColor} onChange={(e) => set("accentColor", e.target.value)} placeholder="#C6A15B" />
              </Field>
              <Field label="Background Tone">
                <Select value={form.bgTone} onChange={(e) => set("bgTone", e.target.value)}>
                  {BG_TONE_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </SectionCard>

          <SectionCard title="Images">
            <ImageUploader images={form.images} onChange={(v) => set("images", v)} />
          </SectionCard>

          <SectionCard title="SEO">
            <Field label="SEO Title" hint="Shown in search engine results">
              <TextInput value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} />
            </Field>
            <Field label="SEO Description">
              <TextArea rows={2} value={form.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} />
            </Field>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="Status">
            <Field label="Publish Status">
              <Select value={form.status} onChange={(e) => set("status", e.target.value)}>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0) + s.slice(1).toLowerCase()}
                  </option>
                ))}
              </Select>
            </Field>
            <Toggle checked={form.featured} onChange={(v) => set("featured", v)} label="Featured" />
            <Toggle checked={form.bestSeller} onChange={(v) => set("bestSeller", v)} label="Best Seller" />
            <Toggle checked={form.newArrival} onChange={(v) => set("newArrival", v)} label="New Arrival" />
          </SectionCard>

          <SectionCard title="Brand">
            <Field label="Brand" required error={errors.brandId}>
              <Select value={form.brandId} onChange={(e) => set("brandId", e.target.value)}>
                <option value="">Select a brand</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
          </SectionCard>

          <SectionCard title="Pricing">
            <Field label="Price (USD)" required error={errors.priceAmount}>
              <TextInput
                type="number"
                min={0}
                value={form.priceAmount}
                onChange={(e) => set("priceAmount", Number(e.target.value))}
              />
            </Field>
            <Field label="Compare-at Price" hint="Optional — shown as a strikethrough price">
              <TextInput
                type="number"
                min={0}
                value={form.compareAtAmount ?? ""}
                onChange={(e) => set("compareAtAmount", e.target.value ? Number(e.target.value) : null)}
              />
            </Field>
          </SectionCard>

          <SectionCard title="Inventory">
            <Field label="SKU" required error={errors.sku}>
              <TextInput value={form.sku} onChange={(e) => set("sku", e.target.value.toUpperCase())} />
            </Field>
            <Field label="Stock Quantity">
              <TextInput
                type="number"
                min={0}
                value={form.stockQuantity}
                onChange={(e) => set("stockQuantity", Number(e.target.value))}
              />
            </Field>
            <Toggle checked={form.inStock} onChange={(v) => set("inStock", v)} label="In Stock" />
          </SectionCard>

          <SectionCard title="Category" error={errors.categoryIds}>
            <div className="space-y-2">
              {categories.map((c) => (
                <Checkbox
                  key={c.id}
                  label={c.name}
                  checked={form.categoryIds.includes(c.id)}
                  onChange={(checked) =>
                    set("categoryIds", checked ? [...form.categoryIds, c.id] : form.categoryIds.filter((id) => id !== c.id))
                  }
                />
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Collection">
            <div className="space-y-2">
              {collections.map((c) => (
                <Checkbox
                  key={c.id}
                  label={c.name}
                  checked={form.collectionIds.includes(c.id)}
                  onChange={(checked) =>
                    set("collectionIds", checked ? [...form.collectionIds, c.id] : form.collectionIds.filter((id) => id !== c.id))
                  }
                />
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </form>
  );
}

function SectionCard({
  title,
  error,
  children,
}: {
  title: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-5 space-y-4">
      <h2 className="text-sm font-medium text-ink">{title}</h2>
      {children}
      {error && <p className="text-[11px] text-red-400">{error}</p>}
    </div>
  );
}
