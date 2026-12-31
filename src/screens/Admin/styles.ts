import styled from 'styled-components';

export const PageWrapper = styled.div`
  min-height: 75vh;
  background-color: #f4f6f8;
  padding: 32px 20px 60px;
`;

export const Container = styled.div`
  max-width: 1240px;
  margin: 0 auto;
`;

export const LoginCard = styled.div`
  max-width: 440px;
  margin: 50px auto;
  background: #ffffff;
  border-radius: 12px;
  padding: 36px 32px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  border-top: 4px solid #d79b4b;
`;

export const LoginTitle = styled.h1`
  font-size: 22px;
  font-weight: 700;
  color: #202426;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const LoginSubtitle = styled.p`
  font-size: 14px;
  color: #64748b;
  margin: 0 0 24px 0;
  line-height: 1.5;
`;

export const HealthBanner = styled.div<{ $variant: 'ok' | 'warn' | 'error' }>`
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  background-color: ${({ $variant }) =>
    $variant === 'ok' ? '#ecfdf5' : $variant === 'warn' ? '#fffbeb' : '#fef2f2'};
  color: ${({ $variant }) =>
    $variant === 'ok' ? '#065f46' : $variant === 'warn' ? '#92400e' : '#991b1b'};
  border: 1px solid
    ${({ $variant }) =>
      $variant === 'ok' ? '#a7f3d0' : $variant === 'warn' ? '#fde68a' : '#fecaca'};
`;

export const HeaderBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
`;

export const PageTitle = styled.h1`
  font-size: 26px;
  font-weight: 800;
  color: #202426;
  margin: 0;
`;

export const ActionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

export const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`;

export const StatCard = styled.div`
  background: #ffffff;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border-left: 4px solid #d79b4b;
`;

export const StatLabel = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 6px;
`;

export const StatValue = styled.div`
  font-size: 28px;
  font-weight: 800;
  color: #202426;
`;

export const StatSub = styled.div`
  font-size: 12px;
  color: #b86b32;
  margin-top: 4px;
  font-weight: 500;
`;

export const TabsBar = styled.div`
  display: flex;
  gap: 8px;
  border-bottom: 2px solid #e2e8f0;
  margin-bottom: 20px;
  overflow-x: auto;
`;

export const TabButton = styled.button<{ $active: boolean }>`
  padding: 12px 18px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${({ $active }) => ($active ? '#b86b32' : '#475569')};
  border-bottom: 3px solid ${({ $active }) => ($active ? '#d79b4b' : 'transparent')};
  margin-bottom: -2px;
  transition: color 0.2s;

  &:hover {
    color: #202426;
  }
`;

export const Card = styled.div`
  background: #ffffff;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
`;

export const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
`;

export const FilterGroup = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  flex: 1;
`;

export const Input = styled.input`
  padding: 9px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  background: #ffffff;
  color: #1e293b;
  min-width: 180px;

  &:focus {
    border-color: #d79b4b;
  }
`;

export const Select = styled.select`
  padding: 9px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  background: #ffffff;
  color: #1e293b;

  &:focus {
    border-color: #d79b4b;
  }
`;

export const Textarea = styled.textarea`
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  width: 100%;
  min-height: 100px;
  resize: vertical;
  font-family: inherit;
  color: #1e293b;

  &:focus {
    border-color: #d79b4b;
  }
`;

export const PrimaryButton = styled.button`
  padding: 9px 16px;
  background-color: #d79b4b;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;

  &:hover:not(:disabled) {
    background-color: #b86b32;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const SecondaryButton = styled.button`
  padding: 9px 14px;
  background-color: #f1f5f9;
  color: #334155;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;

  &:hover:not(:disabled) {
    background-color: #e2e8f0;
  }
`;

export const DangerButton = styled.button`
  padding: 6px 10px;
  background-color: #fee2e2;
  color: #b91c1c;
  border: 1px solid #fecaca;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;

  &:hover {
    background-color: #fecaca;
  }
`;

export const EditButton = styled.button`
  padding: 6px 10px;
  background-color: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;

  &:hover {
    background-color: #dbeafe;
  }
`;

export const TableWrap = styled.div`
  width: 100%;
  overflow-x: auto;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;

  th,
  td {
    padding: 12px 10px;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
    vertical-align: middle;
  }

  th {
    background-color: #f8fafc;
    color: #475569;
    font-weight: 700;
    white-space: nowrap;
  }

  tbody tr:hover {
    background-color: #f8fafc;
  }
`;

export const Badge = styled.span<{ $tone?: 'gold' | 'green' | 'gray' | 'red' }>`
  display: inline-block;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background-color: ${({ $tone }) =>
    $tone === 'gold'
      ? '#fef3c7'
      : $tone === 'green'
        ? '#dcfce7'
        : $tone === 'red'
          ? '#fee2e2'
          : '#e2e8f0'};
  color: ${({ $tone }) =>
    $tone === 'gold'
      ? '#92400e'
      : $tone === 'green'
        ? '#166534'
        : $tone === 'red'
          ? '#991b1b'
          : '#475569'};
`;

export const EmptyState = styled.div`
  text-align: center;
  padding: 40px 16px;
  color: #64748b;
  font-size: 14px;
`;

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.65);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

export const ModalBox = styled.div`
  background: #ffffff;
  width: 100%;
  max-width: 680px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
`;

export const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;

  h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    color: #202426;
  }
`;

export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

export const Field = styled.div<{ $full?: boolean }>`
  grid-column: ${({ $full }) => ($full ? '1 / -1' : 'auto')};
  display: flex;
  flex-direction: column;
  gap: 6px;

  label {
    font-size: 13px;
    font-weight: 600;
    color: #334155;
  }
`;

export const CheckboxRow = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #334155;
  cursor: pointer;
`;

export const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px solid #e2e8f0;
`;
