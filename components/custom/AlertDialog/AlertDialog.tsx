import React from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

interface AlertDialogBoxProps {
  open: boolean;
  onGoHome: () => void;
  onMakeCopy: () => void;
}

const AlertDialogBox = ({
  open,
  onGoHome,
  onMakeCopy,
}: AlertDialogBoxProps) => {
  return (
    <main className="absolute inset-0 flex items-center justify-center">
      <AlertDialog open={open}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-clashLight text-xl">
              You can't access this editor anymore
            </AlertDialogTitle>
            <AlertDialogDescription className="font-clashRegular">
              The owner of this layout has moved it to trash. You can make a
              copy of the layout to continue editing.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="cursor-pointer font-clashRegular"
              onClick={onMakeCopy}
            >
              Make a copy
            </AlertDialogCancel>
            <AlertDialogAction
              className="cursor-pointer font-clashRegular"
              onClick={onGoHome}
            >
              Go back home
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
};

export default AlertDialogBox;
