import React from 'react';
import Svg, { G, Path, type SvgProps } from 'react-native-svg';

export function BackIcon(props: SvgProps) {
  return (
    <Svg
      fill="none"
      preserveAspectRatio="none"
      viewBox="0 0 8.06829 13.3789"
      {...props}
    >
      <Path
        d="M6.68943 0L8.06829 1.37886L2.75772 6.68943L8.06829 12L6.68943 13.3789L0 6.68943L6.68943 0Z"
        fill="currentColor"
      />
    </Svg>
  );
}

export function CaretDownSmallIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 16 16" {...props}>
      <G>
        <Path d="M11 6H5L8 10.5L11 6Z" fill="currentColor" />
      </G>
    </Svg>
  );
}

export function ChevronDownIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 24 24" {...props}>
      <G>
        <Path
          clipRule="evenodd"
          d="M17.946 7.95118L19.1726 9.21622L12.7495 15.8406C12.1602 16.4483 11.185 16.4483 10.5957 15.8406L4.17262 9.21622L5.39923 7.95118L11.6726 14.4211L17.946 7.95118Z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </G>
    </Svg>
  );
}

export function CheckCircleFilledIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 24 24" {...props}>
      <Path
        clipRule="evenodd"
        d="M12 22.5C17.799 22.5 22.5 17.799 22.5 12C22.5 6.20101 17.799 1.5 12 1.5C6.20101 1.5 1.5 6.20101 1.5 12C1.5 17.799 6.20101 22.5 12 22.5ZM17.0304 9.53039L11.0304 15.5304C10.7375 15.8233 10.2626 15.8233 9.96973 15.5304L6.96973 12.5304L8.03039 11.4697L10.5001 13.9394L15.9697 8.46973L17.0304 9.53039Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </Svg>
  );
}

export function MinusCircleFilledIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 24 24" {...props}>
      <Path
        clipRule="evenodd"
        d="M12 22.5C17.799 22.5 22.5 17.799 22.5 12C22.5 6.20101 17.799 1.5 12 1.5C6.20101 1.5 1.5 6.20101 1.5 12C1.5 17.799 6.20101 22.5 12 22.5ZM17.25 12.75H6.75V11.25H17.25V12.75Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </Svg>
  );
}

export function CheckboxCheckIcon(props: SvgProps) {
  return (
    <Svg
      fill="none"
      preserveAspectRatio="none"
      viewBox="0 0 18.5758 12.7634"
      {...props}
    >
      <Path
        clipRule="evenodd"
        d="M18.5758 1.32583L7.15167 12.4888C6.78555 12.8549 6.19196 12.8549 5.82584 12.4888L0 6.40169L1.32583 5.07587L6.48875 10.5001L17.25 0L18.5758 1.32583Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </Svg>
  );
}

export function CheckboxCardCheckIcon({ checkColor, ...props }: SvgProps & { checkColor: string }) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 28 28" {...props}>
      <G>
        <Path d="M0 0H28L0 28V0Z" fill="currentColor" />
        <G>
          <Path
            d="M7.96248 11.0146L13.4073 5.56978L14.2116 6.37412L7.96248 12.6233L4.06054 8.72134L4.86488 7.917L7.96248 11.0146Z"
            fill={checkColor}
          />
        </G>
      </G>
    </Svg>
  );
}

export function CloseMIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 22 22" {...props}>
      <G>
        <Path
          clipRule="evenodd"
          d="M11 11.8933L15.6067 16.5L16.5 15.6067L11.8933 11L16.5 6.39331L15.6067 5.5L11 10.1067L6.39331 5.5L5.5 6.39331L10.1067 11L5.5 15.6067L6.39331 16.5L11 11.8933Z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </G>
    </Svg>
  );
}

/** Figma `chevron-right`（节点 `20818:6570`），基准 `16×16`。 */
export function ChevronRightIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 16 16" {...props}>
      <G>
        <Path
          clipRule="evenodd"
          d="M5 3.90026L5.84336 3.08252L10.2596 7.36459C10.6648 7.75746 10.6648 8.40758 10.2596 8.80045L5.84336 13.0825L5 12.2648L9.31327 8.08252L5 3.90026Z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </G>
    </Svg>
  );
}

/**
 * Figma `item/unit/radio` 的 `theme=line` 勾选图形，基准 `24×24`。
 *
 * `theme=line` 的未选中态没有任何图形（Figma 导出为空 `<g>`），因此只需渲染
 * 选中态的勾；调用方在未选中时应渲染同尺寸空槽位以保持行内对齐。
 */
export function RadioLineCheckIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 24 24" {...props}>
      <G>
        <Path
          clipRule="evenodd"
          d="M19 8.03877L10.39 16.7849C10.1141 17.0717 9.66671 17.0717 9.39078 16.7849L5.00003 12.0157L5.99926 10.9769L9.8904 15.2267L18.0008 7L19 8.03877Z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </G>
    </Svg>
  );
}

/**
 * Figma `warning-circle-filled`，基准 `20×20`（读取自 Progress 节点 `24386:5271`）。
 */
export function WarningCircleFilledIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 20 20" {...props}>
      <G>
        <Path
          d="M18.75 10C18.75 5.16751 14.8325 1.25 10 1.25C5.16751 1.25 1.25 5.16751 1.25 10C1.25 14.8325 5.16751 18.75 10 18.75C14.8325 18.75 18.75 14.8325 18.75 10ZM10.625 5.00038V11.875H9.375V5.00038H10.625ZM9.24286 13.75H10.7429V15.25H9.24286V13.75Z"
          fill="currentColor"
        />
      </G>
    </Svg>
  );
}

/**
 * Figma `close-circle-filled`，基准 `20×20`（读取自 Progress 节点 `24386:5271`）。
 *
 * Progress 里的实例带有 `0.9` 的图层不透明度，但该值未绑定任何变量，项目既有的
 * 同名资产也是满不透明度，因此这里按状态色满不透明渲染。
 */
export function CloseCircleFilledIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 20 20" {...props}>
      <G>
        <Path
          clipRule="evenodd"
          d="M18.75 10C18.75 5.16751 14.8325 1.25 10 1.25C5.16751 1.25 1.25 5.16751 1.25 10C1.25 14.8325 5.16751 18.75 10 18.75C14.8325 18.75 18.75 14.8325 18.75 10ZM9.11613 9.99992L6.02249 13.0936L6.90637 13.9774L10 10.8838L13.0937 13.9775L13.9776 13.0936L10.8839 9.99992L13.9774 6.90637L13.0936 6.02249L10 9.11604L6.90652 6.02255L6.02264 6.90643L9.11613 9.99992Z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </G>
    </Svg>
  );
}

/** NavBar 返回箭头，Figma `chevron-left`（16 画布，按 24 渲染）。 */
export function ChevronLeftIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 16 16" {...props}>
      <Path
        clipRule="evenodd"
        d="M11 3.81774L10.1566 3L5.74042 7.28207C5.33524 7.67494 5.33524 8.32506 5.74042 8.71793L10.1566 13L11 12.1823L6.68672 8L11 3.81774Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </Svg>
  );
}
/** NavBar 首页入口，Figma `house`。 */
export function HouseIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 16 16" {...props}>
      <Path d="M6.00004 11V12H10V11H6.00004Z" fill="currentColor" />
      <Path
        d="M7.64648 1.64646C7.84175 1.4512 8.15833 1.4512 8.35359 1.64646L14.8536 8.14646L14.1465 8.85357L13 7.70712V13.5C13 14.0523 12.5523 14.5 12 14.5H4.00004C3.44775 14.5 3.00004 14.0523 3.00004 13.5V7.70712L1.85359 8.85357L1.14648 8.14646L7.64648 1.64646ZM8.00004 2.70712L4.00004 6.70712V13.5H12V6.70712L8.00004 2.70712Z"
        fill="currentColor"
      />
    </Svg>
  );
}
/** NavBar 更多入口，Figma `more-2`。 */
export function MoreIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 16 16" {...props}>
      <Path
        d="M4.57145 8.00003C4.57145 7.774 4.50442 7.55303 4.37884 7.36509C4.25327 7.17715 4.07478 7.03066 3.86595 6.94416C3.65712 6.85766 3.42733 6.83504 3.20564 6.87914C2.98394 6.92324 2.78031 7.03207 2.62048 7.1919C2.46065 7.35174 2.3518 7.55537 2.3077 7.77707C2.26361 7.99876 2.28624 8.22855 2.37274 8.43738C2.45924 8.64621 2.60572 8.8247 2.79366 8.95028C2.9816 9.07585 3.20256 9.14288 3.4286 9.14288C3.7317 9.14288 4.02239 9.02247 4.23671 8.80814C4.45104 8.59381 4.57145 8.30314 4.57145 8.00003ZM6.85715 8.00003C6.85715 8.22607 6.92418 8.44702 7.04976 8.63496C7.17533 8.8229 7.35383 8.96939 7.56265 9.05589C7.77148 9.14239 8.00127 9.16502 8.22296 9.12093C8.44466 9.07683 8.64829 8.96797 8.80812 8.80814C8.96795 8.64831 9.0768 8.44467 9.1209 8.22298C9.16499 8.00129 9.14236 7.77151 9.05586 7.56268C8.96936 7.35385 8.82288 7.17535 8.63494 7.04977C8.447 6.92419 8.22604 6.85717 8 6.85717C7.84992 6.85717 7.70131 6.88673 7.56265 6.94416C7.424 7.00159 7.29801 7.08578 7.19189 7.1919C7.08576 7.29803 7.00158 7.42402 6.94414 7.56268C6.88671 7.70134 6.85715 7.84995 6.85715 8.00003ZM11.4286 8.00003C11.4286 8.22607 11.4956 8.44702 11.6212 8.63496C11.7467 8.8229 11.9252 8.96939 12.1341 9.05589C12.3429 9.14239 12.5727 9.16502 12.7944 9.12093C13.0161 9.07683 13.2197 8.96797 13.3795 8.80814C13.5394 8.64831 13.6482 8.44467 13.6923 8.22298C13.7364 8.00129 13.7138 7.77151 13.6273 7.56268C13.5408 7.35385 13.3943 7.17535 13.2063 7.04977C13.0184 6.92419 12.7974 6.85717 12.5714 6.85717C12.2684 6.85733 11.9779 6.97782 11.7637 7.19213C11.5495 7.40644 11.4286 7.69703 11.4286 8.00003Z"
        fill="currentColor"
      />
    </Svg>
  );
}
/** NavBar 关闭入口，Figma `close-M`。 */
export function NavBarCloseIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 16 16" {...props}>
      <Path
        clipRule="evenodd"
        d="M8 8.64968L11.3503 12L12 11.3503L8.64968 8L12 4.64968L11.3503 4L8 7.35032L4.64968 4L4 4.64968L7.35032 8L4 11.3503L4.64968 12L8 8.64968Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </Svg>
  );
}
/** NavBar 搜索框内的放大镜，Figma `search`（20 画布）。 */
export function SearchIcon(props: SvgProps) {
  return (
    <Svg fill="none" preserveAspectRatio="none" viewBox="0 0 20 20" {...props}>
      <Path
        clipRule="evenodd"
        d="M12.5003 13.7502C11.4557 14.535 10.1571 15 8.75 15C5.29822 15 2.5 12.2018 2.5 8.75C2.5 5.29822 5.29822 2.5 8.75 2.5C12.2018 2.5 15 5.29822 15 8.75C15 10.3441 14.4032 11.7989 13.4208 12.903L17.1339 16.6161L16.25 17.4999L12.5003 13.7502ZM13.75 8.75C13.75 11.5114 11.5114 13.75 8.75 13.75C5.98858 13.75 3.75 11.5114 3.75 8.75C3.75 5.98858 5.98858 3.75 8.75 3.75C11.5114 3.75 13.75 5.98858 13.75 8.75Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </Svg>
  );
}
