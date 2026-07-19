-- CreateTable
CREATE TABLE "TaskKeyword" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "keyword" TEXT NOT NULL,
    "text" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "TaskKeyword_keyword_key" ON "TaskKeyword"("keyword");
