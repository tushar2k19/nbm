import { useEffect, useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  ACTIVITY_OPTIONS,
  BENEFICIARY_TYPE_OPTIONS,
  GENDER_OPTIONS,
  CATEGORY_OPTIONS,
  isIndividualBeneficiary,
  getActivityCapacityUnit,
  getActivityFrozenFields,
  isCapacityBuildingTraining,
} from "@/data/dropdowns";
import {
  BIHAR_LGD_DISTRICTS,
  biharDistrictByName,
  isBiharState,
  lgdPlaceLabel,
  withCurrentPlace,
} from "@/data/bihar-lgd-demo";
import {
  emptyEditorEntryForm,
  deriveStateShareLakhs,
  deriveTrainingFemales,
  type EditorEntryFormValues,
} from "@/lib/portal-entry-form";
import { isNorthEasternState } from "@/data/indianStates";

function FieldHint({ label, message }: { label: string; message: ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="inline-flex shrink-0 rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={label}
          >
            <Info className="h-4 w-4" aria-hidden />
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[16rem] text-left font-normal leading-snug">
          {message}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

type EditorEntryFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: EditorEntryFormValues) => Promise<void>;
  defaultStateCode?: string | null;
  mode: "add" | "edit";
  entryId?: string | null;
  initialValues?: EditorEntryFormValues | null;
};

export function EditorEntryForm({
  open,
  onOpenChange,
  onSubmit,
  defaultStateCode,
  mode,
  entryId,
  initialValues,
}: EditorEntryFormProps) {
  const [loading, setLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [countError, setCountError] = useState("");
  const [formData, setFormData] = useState<EditorEntryFormValues>(() =>
    emptyEditorEntryForm(defaultStateCode || ""),
  );

  useEffect(() => {
    if (!open) return;
    setLocationError("");
    setCountError("");
    if (mode === "edit" && initialValues) {
      setFormData(initialValues);
      return;
    }
    setFormData(emptyEditorEntryForm(defaultStateCode || ""));
  }, [open, mode, entryId, defaultStateCode]);

  const isIndividual = isIndividualBeneficiary(formData.beneficiary_type);

  const handleChange = (field: keyof EditorEntryFormValues, value: string) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "beneficiary_type" && !isIndividualBeneficiary(value)) {
        next.father_husband_name = "";
        next.gender = "";
        next.age = "";
        next.category = "";
      }
      // When activity changes, clear any fields that are frozen for the new activity.
      if (field === "activity") {
        const frozen = getActivityFrozenFields(value);
        for (const f of frozen) {
          (next as Record<string, string>)[f] = "";
        }
        if (!isCapacityBuildingTraining(value)) {
          next.total_males = "";
          next.total_females = "";
        }
      }
      if (field === "district" && isBiharState(prev.state)) {
        next.block = "";
      }
      if (
        isCapacityBuildingTraining(next.activity) &&
        field !== "total_females" &&
        (field === "total_capacity" || field === "total_males")
      ) {
        const suggestedFemales = deriveTrainingFemales(next.total_capacity, next.total_males);
        if (suggestedFemales != null) {
          next.total_females = suggestedFemales;
        }
      }
      if (field === "center_share_lakhs") {
        const suggestedShare = deriveStateShareLakhs(next.center_share_lakhs, next.state);
        if (suggestedShare != null) {
          next.state_share_lakhs = suggestedShare;
        }
      }
      return next;
    });
  };

  // Returns true if a field must be frozen regardless of beneficiary type.
  const isFrozen = (field: string) => getActivityFrozenFields(formData.activity).includes(field);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBiharState(formData.state) && (!formData.district || !formData.block)) {
      setLocationError("Select a district, then a block in that district.");
      return;
    }
    if (isCapacityBuildingTraining(formData.activity)) {
      const counts: Array<[string, string]> = [
        ["Total Participants", formData.total_capacity],
        ["Total Males", formData.total_males],
        ["Total Females", formData.total_females],
      ];
      const invalid = counts.find(([, value]) => value.trim() !== "" && !/^\d+$/.test(value.trim()));
      if (invalid) {
        setCountError(`${invalid[0]} must be a whole number.`);
        return;
      }
    }
    setLocationError("");
    setCountError("");
    setLoading(true);
    try {
      await onSubmit(formData);
      onOpenChange(false);
    } catch {
      // Parent shows toast; keep dialog open for corrections.
    } finally {
      setLoading(false);
    }
  };

  const isEdit = mode === "edit";
  const isTraining = isCapacityBuildingTraining(formData.activity);
  const useLgdLocations = isBiharState(formData.state);
  const districtOptions = withCurrentPlace(BIHAR_LGD_DISTRICTS, formData.district);
  const blockOptions = withCurrentPlace(
    biharDistrictByName(formData.district)?.blocks ?? [],
    formData.block,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Entry" : "Add Monthly Entry"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update this entry and save. You can submit it for review when ready."
              : "Fill out the details for the new entry. Fields marked with * are required."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 py-4">

          <div className="space-y-2 lg:col-span-3">
            <Label>Activity *</Label>
            <Select required value={formData.activity} onValueChange={(v) => handleChange("activity", v)}>
              <SelectTrigger><SelectValue placeholder="Select Activity" /></SelectTrigger>
              <SelectContent>
                {ACTIVITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Beneficiary Type *</Label>
            <Select required value={formData.beneficiary_type} onValueChange={(v) => handleChange("beneficiary_type", v)}>
              <SelectTrigger><SelectValue placeholder="Select Type" /></SelectTrigger>
              <SelectContent>
                {BENEFICIARY_TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 lg:col-span-2">
            <Label>Beneficiary Name *</Label>
            <Input required value={formData.beneficiary_name} onChange={(e) => handleChange("beneficiary_name", e.target.value)} />
          </div>

          {!isTraining ? (
            <>
              <div className="space-y-2">
                <Label>Father's/Husband's Name</Label>
                <Input disabled={isFrozen("father_husband_name") || !isIndividual} required={isIndividual && !isFrozen("father_husband_name")} value={formData.father_husband_name} onChange={(e) => handleChange("father_husband_name", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Gender</Label>
                <Select disabled={isFrozen("gender") || !isIndividual} required={isIndividual && !isFrozen("gender")} value={formData.gender} onValueChange={(v) => handleChange("gender", v)}>
                  <SelectTrigger><SelectValue placeholder="Select Gender" /></SelectTrigger>
                  <SelectContent>
                    {GENDER_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Age</Label>
                <Input type="number" disabled={isFrozen("age") || !isIndividual} required={isIndividual && !isFrozen("age")} value={formData.age} onChange={(e) => handleChange("age", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Select disabled={isFrozen("category") || !isIndividual} required={isIndividual && !isFrozen("category")} value={formData.category} onValueChange={(v) => handleChange("category", v)}>
                  <SelectTrigger><SelectValue placeholder="Select Category" /></SelectTrigger>
                  <SelectContent>
                    {CATEGORY_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          ) : null}

          <div className="space-y-2">
            <Label>Mobile Number *</Label>
            <Input required pattern="[0-9]{10}" title="10 digit mobile number" value={formData.mobile} onChange={(e) => handleChange("mobile", e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>District *</Label>
            {useLgdLocations ? (
              <Select required value={formData.district} onValueChange={(v) => handleChange("district", v)}>
                <SelectTrigger><SelectValue placeholder="Select district" /></SelectTrigger>
                <SelectContent>
                  {districtOptions.map((district) => (
                    <SelectItem key={`${district.code}-${district.name}`} value={district.name}>
                      {district.code ? lgdPlaceLabel(district) : district.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input required value={formData.district} onChange={(e) => handleChange("district", e.target.value)} />
            )}
          </div>

          <div className="space-y-2">
            <Label>Block *</Label>
            {useLgdLocations ? (
              <Select
                required
                value={formData.block}
                onValueChange={(v) => handleChange("block", v)}
                disabled={!formData.district}
              >
                <SelectTrigger>
                  <SelectValue placeholder={formData.district ? "Select block" : "Select a district first"} />
                </SelectTrigger>
                <SelectContent>
                  {blockOptions.map((block) => (
                    <SelectItem key={`${block.code}-${block.name}`} value={block.name}>
                      {block.code ? lgdPlaceLabel(block) : block.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input required value={formData.block} onChange={(e) => handleChange("block", e.target.value)} />
            )}
            {locationError ? <p className="text-xs text-destructive">{locationError}</p> : null}
          </div>

          <div className="space-y-2">
            <Label>Village *</Label>
            <Input required value={formData.village} onChange={(e) => handleChange("village", e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>State</Label>
            <Input disabled value={formData.state} />
          </div>

          <div className="space-y-2">
            <Label>PIN Code *</Label>
            <Input required pattern="[0-9]{6}" title="6 digit PIN code" value={formData.pin_code} onChange={(e) => handleChange("pin_code", e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Total Project Investment (Lakhs)</Label>
            <Input type="number" step="0.01" value={formData.total_project_investment_lakhs} onChange={(e) => handleChange("total_project_investment_lakhs", e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Center Share (Lakhs)</Label>
            <Input type="number" step="0.01" value={formData.center_share_lakhs} onChange={(e) => handleChange("center_share_lakhs", e.target.value)} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <Label className="mb-0">State Share (Lakhs)</Label>
              <FieldHint
                label="How state share is calculated"
                message={
                  isNorthEasternState(formData.state) ? (
                    <>
                      Auto-filled as <span className="font-bold">Center Share × 1/9</span> for North-Eastern states.
                    </>
                  ) : (
                    <>
                      Auto-filled as <span className="font-bold">Center Share × 2/3</span>.
                    </>
                  )
                }
              />
            </div>
            <Input type="number" step="0.01" value={formData.state_share_lakhs} onChange={(e) => handleChange("state_share_lakhs", e.target.value)} />
          </div>

          {isTraining ? (
            <>
              <div className="space-y-2">
                <Label>Total Participants</Label>
                <Input
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={formData.total_capacity}
                  onChange={(e) => handleChange("total_capacity", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Total Males</Label>
                <Input
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={formData.total_males}
                  onChange={(e) => handleChange("total_males", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  <Label className="mb-0">Total Females</Label>
                  <FieldHint
                    label="How total females is calculated"
                    message="Auto-filled as participants minus males; you can change this for other genders."
                  />
                </div>
                <Input
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={formData.total_females}
                  onChange={(e) => handleChange("total_females", e.target.value)}
                />
              </div>
              {countError ? <p className="text-xs text-destructive lg:col-span-3">{countError}</p> : null}
            </>
          ) : (
            <div className="space-y-2">
              <Label>Total Capacity</Label>
              {(() => {
                const unit = getActivityCapacityUnit(formData.activity);
                return unit ? (
                  <div className="relative">
                    <Input
                      value={formData.total_capacity}
                      onChange={(e) => handleChange("total_capacity", e.target.value)}
                      className="pr-28"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted-foreground select-none">
                      {unit}
                    </span>
                  </div>
                ) : (
                  <Input value={formData.total_capacity} onChange={(e) => handleChange("total_capacity", e.target.value)} />
                );
              })()}
            </div>
          )}

          {!isTraining ? (
            <div className="space-y-2">
              <Label>Employment Generated</Label>
              <Input type="number" disabled={isFrozen("employment_generated")} value={formData.employment_generated} onChange={(e) => handleChange("employment_generated", e.target.value)} />
            </div>
          ) : null}

          <DialogFooter className="lg:col-span-3 mt-4 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : isEdit ? "Save Changes" : "Save Draft"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
