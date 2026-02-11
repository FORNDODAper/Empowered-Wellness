
'use client';

import { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, Trash2, RotateCcw, Trash } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { CardHeader, CardTitle, CardContent } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';


export type HistoryLogEntry = {
  [key: string]: string | number | boolean | undefined;
  createdAt: string;
  measurementTime?: string;
  startTime?: string;
  endTime?: string;
  isDeleted?: boolean;
};

export type HistoryLogColumn = {
    key: string;
    label: string;
    type: 'text' | 'number' | 'datetime-local' | 'date' | 'number-text';
    step?: string;
    text?: string;
}

type HistoryLogProps = {
  data: HistoryLogEntry[];
  columns: HistoryLogColumn[];
  onUpdate: (entry: HistoryLogEntry) => void;
  onDelete: (entry: HistoryLogEntry) => void;
  onRestore: (entry: HistoryLogEntry) => void;
  onPermanentDelete: (entry: HistoryLogEntry) => void;
  displayTime?: boolean;
  valueFormatter?: (value: string | number) => string;
  showMetadataEditor: boolean;
  translations: {
    title: string;
    measurementTime: string;
    createdAt: string;
    value?: string;
    edit: string;
    delete: string;
    restore: string;
    permanentDelete: string;
    cancel: string;
    save: string;
    confirmDeleteTitle: string;
    confirmDeleteDescription: string;
    confirmPermanentDeleteDescription: string;
  }
};

export function HistoryLog({ 
  data, 
  columns, 
  onUpdate, 
  onDelete, 
  onRestore,
  onPermanentDelete,
  displayTime = false, 
  valueFormatter,
  showMetadataEditor,
  translations 
}: HistoryLogProps) {
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<HistoryLogEntry | null>(null);
  const [editedData, setEditedData] = useState<HistoryLogEntry | null>(null);

  const sortedData = useMemo(() => {
    const key = data[0]?.measurementTime ? 'measurementTime' : data[0]?.endTime ? 'endTime' : 'createdAt';
    return [...data].sort((a, b) => new Date(b[key] as string).getTime() - new Date(a[key] as string).getTime());
  }, [data]);

  const handleEditClick = (entry: HistoryLogEntry) => {
    setSelectedEntry(entry);
    setEditedData(entry);
    setEditDialogOpen(true);
  };

  const handleSaveClick = () => {
    if (editedData) {
      onUpdate(editedData);
    }
    setEditDialogOpen(false);
    setSelectedEntry(null);
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, valueAsNumber, type } = e.target;
    setEditedData(prev => prev ? ({ ...prev, [name]: type === 'number' ? valueAsNumber : value }) : null);
  }

  const formatDate = (dateString: string, includeTime: boolean) => {
    const date = new Date(dateString);
    if (includeTime) {
      return date.toLocaleString(undefined, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }
  
  const formatValueForDisplay = (entry: HistoryLogEntry, column: HistoryLogColumn) => {
     const val = entry[column.key];
     if (valueFormatter && column.key === 'value' && val !== undefined) {
        return valueFormatter(val as string | number);
     }
     return val ?? '';
  }

  return (
    <>
      <CardHeader>
        <CardTitle>{translations.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}
                {data[0]?.measurementTime && <TableHead>{translations.measurementTime}</TableHead>}
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedData.map((entry, index) => (
                <TableRow 
                  key={`${entry.createdAt}-${index}`}
                  className={cn(entry.isDeleted && 'text-muted-foreground line-through')}
                >
                  {columns.map(col => <TableCell key={col.key}>{formatValueForDisplay(entry, col)}</TableCell>)}
                   {entry.measurementTime && <TableCell>{formatDate(entry.measurementTime, displayTime)}</TableCell>}
                  <TableCell className="text-right">
                    {entry.isDeleted ? (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => onRestore(entry)}>
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                              <AlertDialogHeader>
                                  <AlertDialogTitle>{translations.confirmDeleteTitle}</AlertDialogTitle>
                                  <AlertDialogDescription>{translations.confirmPermanentDeleteDescription}</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                  <AlertDialogCancel>{translations.cancel}</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => onPermanentDelete(entry)}>{translations.permanentDelete}</AlertDialogAction>
                              </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </>
                    ) : (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(entry)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>{translations.confirmDeleteTitle}</AlertDialogTitle>
                                    <AlertDialogDescription>{translations.confirmDeleteDescription}</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>{translations.cancel}</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => onDelete(entry)}>{translations.delete}</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>

      <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{translations.edit}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {editedData && columns.map(col => (
               <div className="space-y-2" key={col.key}>
                <Label htmlFor={col.key}>{col.label}</Label>
                <Input
                  id={col.key}
                  name={col.key}
                  type={col.type}
                  step={col.step}
                  value={editedData[col.key] as any}
                  onChange={handleInputChange}
                />
              </div>
            ))}
             {editedData?.measurementTime && (
                <div className="space-y-2">
                    <Label htmlFor="measurementTime">{translations.measurementTime}</Label>
                    <Input
                        id="measurementTime"
                        name="measurementTime"
                        type="datetime-local"
                        value={editedData.measurementTime}
                        onChange={handleInputChange}
                    />
                </div>
            )}
             {showMetadataEditor && editedData?.createdAt && (
                <div className="space-y-2">
                    <Label htmlFor="createdAt">{translations.createdAt}</Label>
                    <Input
                        id="createdAt"
                        name="createdAt"
                        type="datetime-local"
                        value={editedData.createdAt}
                        onChange={handleInputChange}
                    />
                </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>{translations.cancel}</Button>
            <Button onClick={handleSaveClick}>{translations.save}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
