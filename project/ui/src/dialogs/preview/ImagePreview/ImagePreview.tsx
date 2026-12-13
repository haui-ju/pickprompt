import { Modal } from '../../../components/Modal';

export interface ImagePreviewProps {
  name: string;
  src: string;
  onClose: () => void;
}

export const ImagePreview = ({ name, src, onClose }: ImagePreviewProps) => (
  <Modal open title={name} onClose={onClose}>
    <img class="image-preview" src={src} alt={name} />
  </Modal>
);
