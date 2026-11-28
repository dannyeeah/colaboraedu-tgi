BEGIN;

CREATE TABLE "Certificate" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "courseTitle" TEXT NOT NULL,
    "duration" INTEGER NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL,
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Certificate_pkey"
        PRIMARY KEY ("id"),

    CONSTRAINT "Certificate_userId_fkey"
        FOREIGN KEY ("userId")
        REFERENCES "user"("id")
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT "Certificate_courseId_fkey"
        FOREIGN KEY ("courseId")
        REFERENCES "courses"("id")
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "Certificate_code_key"
    ON "Certificate"("code");

CREATE UNIQUE INDEX "Certificate_userId_courseId_key"
    ON "Certificate"("userId", "courseId");

CREATE INDEX "Certificate_courseId_idx"
    ON "Certificate"("courseId");

COMMIT;