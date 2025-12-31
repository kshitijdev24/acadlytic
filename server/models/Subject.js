const subjectSchema = new Schema({
  name: { type: String, required: true },
  code: { type: String, unique: true, sparse: true },
  teacherId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now }
});
subjectSchema.index({ teacherId: 1 });
module.exports = model("Subject", subjectSchema);