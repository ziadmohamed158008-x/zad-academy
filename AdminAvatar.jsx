import PageHeader from "@/components/PageHeader";
import AvatarItemsPanel from "@/components/admin/AvatarItemsPanel";
import AvatarLooksPanel from "@/components/admin/AvatarLooksPanel";
import AvatarGrantPanel from "@/components/admin/AvatarGrantPanel";

export default function AdminAvatar() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="ZAD AVATAR"
        description="عناصر شخصية الطالب (ملابس وإكسسوارات وألقاب) بالنقاط، ومستويات الطالب، ومنح العملات والألقاب"
      />
      <AvatarLooksPanel />
      <AvatarGrantPanel />
      <AvatarItemsPanel />
    </div>
  );
}