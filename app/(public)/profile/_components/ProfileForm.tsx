"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import { useUploadThing } from "@/lib/uploadthing";
import { profileSchema } from "@/lib/zodSchemas";
import { Camera, Loader2, Video } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

interface ProfileFormProps {
  name: string;
  email: string;
  image: string;
  bio: string;
  videoCreator: boolean;
}

export function ProfileForm({
  name: initialName,
  email,
  image,
  bio: initialBio,
  videoCreator: initialVideoCreator,
}: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [videoCreator, setVideoCreator] = useState(initialVideoCreator);
  const [savedAsVideoCreator, setSavedAsVideoCreator] =
    useState(initialVideoCreator);
  const [profileImage, setProfileImage] = useState(image);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const { startUpload, isUploading } = useUploadThing("profileImageUploader", {
    onClientUploadComplete: async (files) => {
      const uploadedFile = files[0];

      if (!uploadedFile) {
        toast.error("O upload não retornou uma imagem. Tente novamente.");
        return;
      }

      await authClient.updateUser({
        image: uploadedFile.ufsUrl,
        fetchOptions: {
          onSuccess: () => {
            setProfileImage(uploadedFile.ufsUrl);
            toast.success("Foto de perfil atualizada.");
            router.refresh();
          },
          onError: () => {
            toast.error("A imagem foi enviada, mas não foi possível salvar no perfil.");
          },
        },
      });
    },
    onUploadError: (error) => {
      toast.error(error.message || "Não foi possível enviar a imagem.");
    },
  });

  async function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";

    if (!file) return;

    await startUpload([file]);
  }

  function saveProfile() {
    const validation = profileSchema.safeParse({ name, bio, videoCreator });

    if (!validation.success) {
      toast.error(validation.error.issues[0]?.message);
      return;
    }

    startTransition(async () => {
      await authClient.updateUser({
        name: validation.data.name,
        bio: validation.data.bio,
        videoCreator: validation.data.videoCreator,
        fetchOptions: {
          onSuccess: () => {
            const creatorStatusChanged =
              validation.data.videoCreator !== savedAsVideoCreator;
            setSavedAsVideoCreator(validation.data.videoCreator);
            toast.success(
              creatorStatusChanged
                ? validation.data.videoCreator
                  ? "Modo criador ativado. Agora você pode criar seus cursos e vídeos."
                  : "Modo criador desativado."
                : "Perfil atualizado com sucesso."
            );
            router.refresh();
          },
          onError: () => {
            toast.error(
              "Não foi possível atualizar o perfil. Verifique a conexão com o banco e se a atualização da coluna bio foi aplicada."
            );
          },
        },
      });
    });
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="flex shrink-0 flex-col items-center gap-2">
            <Avatar className="size-16">
              <AvatarImage src={profileImage} alt={`Foto de ${name}`} />
              <AvatarFallback>
                {name.trim().charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Selecionar nova foto de perfil"
              disabled={pending || isUploading}
              onChange={handleImageChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending || isUploading}
              onClick={() => imageInputRef.current?.click()}
            >
              {isUploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Camera className="size-4" />
              )}
              {isUploading ? "Enviando..." : "Trocar foto"}
            </Button>
          </div>
          <div>
            <CardTitle>Informações pessoais</CardTitle>
            <CardDescription>
              Atualize seu nome e conte um pouco sobre você.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form
          className="grid gap-6"
          onSubmit={(event) => {
            event.preventDefault();
            saveProfile();
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={80}
              disabled={pending}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={email}
              disabled
              readOnly
            />
            <p className="text-xs text-muted-foreground">
              O e-mail da conta não pode ser alterado por aqui.
            </p>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="bio">Sobre você</Label>
              <span className="text-xs text-muted-foreground">
                {bio.length}/300
              </span>
            </div>
            <Textarea
              id="bio"
              name="bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              maxLength={300}
              rows={5}
              placeholder="Escreva uma breve descrição sobre você."
              disabled={pending}
            />
          </div>

          <div className="rounded-lg border p-4">
            <div className="flex items-start gap-3">
              <Checkbox
                id="video-creator"
                checked={videoCreator}
                onCheckedChange={(checked) =>
                  setVideoCreator(checked === true)
                }
                disabled={pending}
                className="mt-1"
              />
              <div className="grid gap-1">
                <Label htmlFor="video-creator" className="cursor-pointer">
                  Quero me tornar criador de cursos e vídeos
                </Label>
                <p className="text-sm text-muted-foreground">
                  Ative e salve esta opção para liberar a criação e o
                  gerenciamento dos seus próprios cursos, aulas e vídeos.
                </p>
              </div>
            </div>
          </div>

          {savedAsVideoCreator && (
            <div className="flex flex-col gap-4 rounded-lg border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">Sua área de criador está pronta</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Comece criando um curso e depois adicione aulas e vídeos.
                </p>
              </div>
              <Button asChild className="w-full sm:w-auto">
                <Link href="/admin/courses/create">
                  <Video className="size-4" />
                  Criar meu primeiro curso
                </Link>
              </Button>
            </div>
          )}

          <Button type="submit" className="w-full sm:w-fit" disabled={pending}>
            {pending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Salvando...
              </>
            ) : (
              "Salvar alterações"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
