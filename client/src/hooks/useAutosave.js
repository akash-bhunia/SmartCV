import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { saveResumeThunk } from "../features/editor/editorSlice";

export function useAutosave(delayMs = 1500) {
  const dispatch = useDispatch();
  const saveStatus = useSelector((state) => state.editor.saveStatus);
  const currentResume = useSelector((state) => state.editor.currentResume);

  useEffect(() => {
    if (!currentResume?._id || saveStatus !== "dirty") return;

    const timer = setTimeout(() => {
      dispatch(saveResumeThunk());
    }, delayMs);

    return () => clearTimeout(timer);
  }, [currentResume, saveStatus, delayMs, dispatch]);
}
