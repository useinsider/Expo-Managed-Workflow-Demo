import RNInsider from "react-native-insider";

import { INSIDER_PARTNER } from "@/constants/insider";

export function redirectSystemPath({ path, initial }: { path: string, initial: boolean }) {
    if (path.includes(`insider${INSIDER_PARTNER}`)) {
        console.log('path', path);

        RNInsider.handleURL(path);

        return '';
    } else {
        return path;
    }
}