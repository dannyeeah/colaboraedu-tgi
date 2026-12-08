
import { PublicCourseType } from "@/app/data/course/get-all-courses";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useConstructUrl } from "@/hooks/use-construct-url";
import {
  getCourseCategoryLabel,
  getCourseLevelLabel,
} from "@/lib/course-labels";
import { ArrowRight, Tag, TimerIcon, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface iAppProps {
  data: PublicCourseType;
}

export function PublicCourseCard({ data }: iAppProps) {
  const thumbnailUrl = useConstructUrl(data.fileKey);

  return (
    <Card className="group relative flex h-full flex-col overflow-hidden py-0 gap-0">
      <Badge className="absolute top-2 right-2 z-10">
        {getCourseLevelLabel(data.level)}
      </Badge>

      <Image
        width={600}
        height={400}
        className="w-full rounded-t-xl aspect-video object-cover"
        src={thumbnailUrl}
        alt={`Imagem de capa do curso ${data.title}`}
      />

      <CardContent className="flex flex-1 flex-col p-4">
        <Link
          className="font-medium text-lg line-clamp-2 hover:underline group-hover:text-primary transition-colors"
          href={`/courses/${data.slug}`}
        >
          {data.title}
        </Link>

        <p className="line-clamp-2 text-sm text-muted-foreground leading-tight mt-2">
          {data.smallDescription}
        </p>

        {/* Autor do curso */}
        <div className="mt-3 flex items-center gap-x-2">
          <UserRound className="size-6 shrink-0 p-1 rounded-md text-primary bg-primary/10" />

          <p className="text-sm text-muted-foreground">
            Publicado por:{" "}
            {data.user ? (
              <Link
                href={`/profile/${encodeURIComponent(data.user.id)}`}
                className="font-medium text-primary hover:underline transition-colors"
              >
                {data.user.name}
              </Link>
            ) : (
              <span className="font-medium text-foreground">
                Autor não informado
              </span>
            )}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-x-2">
            <TimerIcon className="size-6 p-1 rounded-md text-primary bg-primary/10" />

            <p className="text-sm text-muted-foreground">
              {data.duration}h
            </p>
          </div>

          <div className="flex items-center gap-x-2">
            <Tag className="size-6 p-1 rounded-md text-primary bg-primary/10" />

            <p className="text-sm text-muted-foreground">
              {getCourseCategoryLabel(data.category)}
            </p>
          </div>
        </div>

        <div className="mt-auto pt-4">
          <Link
            href={`/courses/${data.slug}`}
            className={buttonVariants({
              className: "w-full",
            })}
          >
            Conhecer curso
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export function PublicCourseCardSkeleton() {
  return (
    <Card className="group relative flex h-full flex-col overflow-hidden py-0 gap-0">
      <div className="absolute top-2 right-2 z-10">
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>

      <div className="w-full relative h-fit">
        <Skeleton className="w-full rounded-t-xl aspect-video" />
      </div>

      <CardContent className="flex flex-1 flex-col p-4">
        <div className="space-y-2">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-3/4" />
        </div>

        <div className="mt-2 space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>

        {/* Carregamento do autor */}
        <div className="mt-3 flex items-center gap-x-2">
          <Skeleton className="size-6 rounded-md" />
          <Skeleton className="h-4 w-40" />
        </div>

        <div className="mt-4 flex items-center gap-x-5">
          <div className="flex items-center gap-x-2">
            <Skeleton className="size-6 rounded-md" />
            <Skeleton className="h-4 w-10" />
          </div>

          <div className="flex items-center gap-x-2">
            <Skeleton className="size-6 rounded-md" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>

        <div className="mt-auto pt-4">
          <Skeleton className="w-full h-10 rounded-md" />
        </div>
      </CardContent>
    </Card>
  );
}
