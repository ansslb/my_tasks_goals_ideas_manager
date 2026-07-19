-- CreateTable
CREATE TABLE "NoteCategory" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "_NoteToNoteCategory" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,
    CONSTRAINT "_NoteToNoteCategory_A_fkey" FOREIGN KEY ("A") REFERENCES "Note" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "_NoteToNoteCategory_B_fkey" FOREIGN KEY ("B") REFERENCES "NoteCategory" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "NoteCategory_name_key" ON "NoteCategory"("name");

-- CreateIndex
CREATE UNIQUE INDEX "_NoteToNoteCategory_AB_unique" ON "_NoteToNoteCategory"("A", "B");

-- CreateIndex
CREATE INDEX "_NoteToNoteCategory_B_index" ON "_NoteToNoteCategory"("B");
