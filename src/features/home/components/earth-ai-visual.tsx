import Image from "next/image";
import { brand } from "@/config/media";
import styles from "./visual.module.css";
export function Visual() {
  return (
    <div className="overflow-clip -mx-5 px-5 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div
        aria-hidden
        className={styles.float + " min-w-0 pointer-events-none"}
      >
        <Image
          className={styles.art}
          src={brand("earth-ai", "f_webp,q_auto")}
          width={710}
          height={470}
          unoptimized
          preload
          alt=""
        />
      </div>
    </div>
  );
}
