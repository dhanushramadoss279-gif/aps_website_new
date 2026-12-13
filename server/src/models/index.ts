import mongoose, { Schema, type InferSchemaType } from 'mongoose';

/* ---------------- Enquiry ---------------- */
export const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Quotation Sent',
  'In Progress',
  'Completed',
  'Cancelled',
] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_SOURCES = ['contact', 'quote', 'chatbot'] as const;

const enquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    mobile: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 150, default: '' },
    service: { type: String, trim: true, maxlength: 120, default: '' },
    location: { type: String, trim: true, maxlength: 200, default: '' },
    message: { type: String, trim: true, maxlength: 3000, default: '' },
    // Extra quote-form fields
    propertyType: { type: String, trim: true, maxlength: 60, default: '' },
    budget: { type: String, trim: true, maxlength: 60, default: '' },
    timeline: { type: String, trim: true, maxlength: 60, default: '' },
    attachments: [{ key: String, originalName: String, size: Number, mime: String }],
    source: { type: String, enum: ENQUIRY_SOURCES, default: 'contact' },
    language: { type: String, enum: ['en', 'ta'], default: 'en' },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'New', index: true },
    notes: { type: String, trim: true, maxlength: 3000, default: '' },
    statusHistory: [
      {
        status: { type: String, enum: ENQUIRY_STATUSES },
        at: { type: Date, default: Date.now },
        by: String,
      },
    ],
  },
  { timestamps: true },
);
enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ name: 'text', mobile: 'text', email: 'text', service: 'text', location: 'text' });
export type EnquiryDoc = InferSchemaType<typeof enquirySchema>;
export const Enquiry = mongoose.model('Enquiry', enquirySchema);

/* ---------------- Project / gallery item ---------------- */
const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    category: { type: String, required: true, trim: true, maxlength: 60, index: true },
    kind: { type: String, enum: ['project', 'product'], default: 'project', index: true },
    image: { type: String, required: true },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    location: { type: String, trim: true, maxlength: 150, default: '' },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    seedId: { type: String, index: true, sparse: true },
  },
  { timestamps: true },
);
export const Project = mongoose.model('Project', projectSchema);

/* ---------------- Service ---------------- */
const serviceSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 80 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    shortTitle: { type: String, trim: true, maxlength: 60, default: '' },
    category: { type: String, trim: true, maxlength: 60, default: '' },
    icon: { type: String, trim: true, maxlength: 40, default: 'building' },
    image: { type: String, default: '' },
    summary: { type: String, trim: true, maxlength: 300, default: '' },
    description: { type: String, trim: true, maxlength: 4000, default: '' },
    features: [{ type: String, trim: true, maxlength: 120 }],
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export const Service = mongoose.model('Service', serviceSchema);

/* ---------------- Site settings (single document) ---------------- */
const settingsSchema = new Schema(
  {
    key: { type: String, default: 'site', unique: true },
    companyName: { type: String, default: 'APS Fabrication' },
    tagline: { type: String, default: 'Artisans of Precision Steel' },
    phone: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    workingHours: { type: String, default: '' },
    mapEmbedUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    social: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
  },
  { timestamps: true },
);
export const Settings = mongoose.model('Settings', settingsSchema);

/* ---------------- Admin user ---------------- */
const adminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: 'Administrator' },
    lastLoginAt: Date,
  },
  { timestamps: true },
);
export const Admin = mongoose.model('Admin', adminSchema);
