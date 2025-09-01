/* eslint-disable no-unused-vars */
import React, { useState, useRef, useEffect } from 'react';

import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined,
  BulbOutlined,
  CodeOutlined,
  SaveOutlined,
  CopyOutlined,
  DeleteOutlined,
  PlusCircleOutlined
} from '@ant-design/icons';
import {
  Card,
  Input,
  Button,
  Select,
  Form,
  notification,
  Alert,
  Divider,
  Space,
  Tag,
  Collapse,
  Tooltip,
  Progress,
  Flex
} from 'antd';
import { isEmpty, map, uniq } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import Loading from '@/components/common/loading/Loading';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllCrmObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSetupObjectQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';

const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;

// TypeScript Interfaces
interface Operator {
  value: string;
  description: string;
  example?: string;
}

interface WordPosition {
  word: string;
  start: number;
  end: number;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

interface RuleAction {
  pricelistitemid: string;
  field: string;
  operator: string;
  value: string;
  action: string;
}

interface RuleOutput {
  name: string;
  description: string;
  ruleType: string;
  sequence: number;
  conditions: string;
  actions: RuleAction[];
}

interface CPQRuleBuilderProps {
  afterSubmit?: () => void;
  editedData: any;
}

interface FieldsState {
  lineItem: string[];
  product: string[];
}

interface FieldDefinition {
  name?: string;
  type?: string;
  label?: string;
  [key: string]: any;
}

interface ProductOption {
  id: string;
  name: string;
  [key: string]: any;
}

interface EntityDefinitionResponse {
  fieldDefinitions?: FieldDefinition[];
  [key: string]: any;
}

interface ApiResponse<T = any> {
  data?: T;
  statusCode?: number;
  [key: string]: any;
}

const CPQRuleBuilder: React.FC<CPQRuleBuilderProps> = ({ afterSubmit, editedData }) => {
  // State with proper TypeScript typing
  const [conditionsText, setConditionsText] = useState<string>('');
  const [actionsText, setActionsText] = useState<string>('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [cursorPosition, setCursorPosition] = useState<number>(0);
  const [fields, setFields] = useState<FieldsState>({ lineItem: [], product: [] });
  const [productNames, setProductNames] = useState<string[]>([]);
  const [accountNames, setAccountNames] = useState<string[]>([]);
  const [allProductOptions, setAllProductOptions] = useState<ProductOption[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState<number>(0);
  const [activeTextarea, setActiveTextarea] = useState<'conditions' | 'actions'>('conditions');
  const [validationResult, setValidationResult] = useState<ValidationResult>({
    isValid: true,
    errors: [],
    warnings: []
  });
  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [ruleComplexity, setRuleComplexity] = useState<number>(0);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  // Add a ref to track the previous ruleOnValue to prevent unnecessary clearing
  const prevRuleOnValueRef = useRef<string>('');

  // Form and refs
  const [form] = Form.useForm();
  const ruleOnValue = Form.useWatch('ruleOn', form) as string;
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const conditionsRef = useRef<any>(null);
  const actionsRef = useRef<any>(null);

  // API hooks
  const allProductsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.products });
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const productEntityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.product,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const lineItemEntityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Pricing.quote,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const [upsertProductRule] = useUpsertSetupObjectMutation();

  // IMPROVEMENT 1: Process products with deduplication and ensure immediate availability
  useEffect(() => {
    if (allProductsQuery.isSuccess && allProductsQuery.data) {
      const products = allProductsQuery.data as ProductOption[];
      setAllProductOptions(products);

      const names = products
        .map((product: ProductOption) => {
          const name = product.name?.toString() || '';
          return name.includes(' ') ? `"${name}"` : name;
        })
        .filter(Boolean);

      const uniqueNames = uniq(names);
      setProductNames(uniqueNames);

      // Force update suggestions if we're currently focused and in product context
      if (activeTextarea && ruleOnValue === 'Product') {
        const currentSuggestions = getConditionSuggestions();
        setSuggestions(currentSuggestions);
      }

      // console.log('Product names loaded immediately:', uniqueNames.length, 'products');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allProductsQuery, activeTextarea, ruleOnValue]);

  useEffect(() => {
    if (allAccountsQuery.isSuccess && allAccountsQuery.data) {
      // Handle both array and object responses
      let accounts: ProductOption[] = [];

      if (Array.isArray(allAccountsQuery.data)) {
        accounts = allAccountsQuery.data;
      } else if (allAccountsQuery.data.data && Array.isArray(allAccountsQuery.data.data)) {
        accounts = allAccountsQuery.data.data;
      } else if (allAccountsQuery.data.accounts && Array.isArray(allAccountsQuery.data.accounts)) {
        accounts = allAccountsQuery.data.accounts;
      } else {
        console.log('Unexpected accounts data structure:', allAccountsQuery.data);
        return;
      }

      const names = accounts
        .map((account: ProductOption) => {
          const name = account.name?.toString() || '';
          return name.includes(' ') ? `"${name}"` : name;
        })
        .filter(Boolean);

      const uniqueNames = uniq(names);
      setAccountNames(uniqueNames);

      // Force update suggestions if we're currently focused and in quote context
      if (activeTextarea && ruleOnValue === 'Quote') {
        const currentSuggestions = getConditionSuggestions();
        setSuggestions(currentSuggestions);
      }

      console.log('Account names loaded immediately:', uniqueNames.length, 'accounts');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allAccountsQuery, activeTextarea, ruleOnValue]);

  // FIXED: Only clear conditions when Rule On value actually changes, not when conditions text changes
  useEffect(() => {
    // Only proceed if ruleOnValue exists and has actually changed from the previous value
    if (ruleOnValue && prevRuleOnValueRef.current && ruleOnValue !== prevRuleOnValueRef.current && conditionsText) {
      // Clear conditions when switching between Rule On values
      setConditionsText('');
      setActionsText('');

      // Clear validation results
      setValidationResult({
        isValid: true,
        errors: [],
        warnings: []
      });

      // Hide suggestions
      setShowSuggestions(false);

      notification.info({
        message: 'Conditions Cleared',
        description: `Conditions have been cleared due to Rule On change to "${ruleOnValue}"`,
        duration: 3
      });
    }

    // Update the previous value ref
    prevRuleOnValueRef.current = ruleOnValue || '';
  }, [ruleOnValue]); // Only depend on ruleOnValue, not conditionsText

  // Handle edited data
  useEffect(() => {
    if (!isEmpty(editedData)) {
      form.setFieldsValue({ ...editedData });
      if (editedData.conditions) {
        setConditionsText(editedData.conditions);
      }
      // Also update the ref when editing data to prevent clearing
      if (editedData.ruleOn) {
        prevRuleOnValueRef.current = editedData.ruleOn;
      }
    }
  }, [editedData, form]);

  // Process field definitions with TypeScript safety and deduplication
  useEffect(() => {
    if (lineItemEntityDefQuery.isSuccess && productEntityDefQuery.isSuccess) {
      console.log('Line Item Entity Data:', lineItemEntityDefQuery.data);
      console.log('Product Entity Data:', productEntityDefQuery.data);

      const lineItemResponse = lineItemEntityDefQuery.data as EntityDefinitionResponse;
      const productResponse = productEntityDefQuery.data as EntityDefinitionResponse;

      const lineItemFieldDefs: FieldDefinition[] = lineItemResponse?.fieldDefinitions || [];
      const productFieldDefs: FieldDefinition[] = productResponse?.fieldDefinitions || [];

      console.log('Raw Line Item Field Definitions:', lineItemFieldDefs);
      console.log('Raw Product Field Definitions:', productFieldDefs);

      // Process line item fields with type safety
      const processedLineItemFields = lineItemFieldDefs
        .filter((field: FieldDefinition): field is FieldDefinition & { name: string } =>
          Boolean(field?.name && typeof field.name === 'string')
        )
        .map((field) => `quote.${field.name}`)
        .sort();

      // Process product fields with type safety
      const processedProductFields = productFieldDefs
        .filter((field: FieldDefinition): field is FieldDefinition & { name: string } =>
          Boolean(field?.name && typeof field.name === 'string')
        )
        .map((field) => `product.${field.name}`)
        .sort();

      // Remove duplicates and ensure primary fields
      const uniqueLineItemFields = uniq(['quote.name', 'quote.accountname', ...processedLineItemFields]);
      const uniqueProductFields = uniq(['product.name', ...processedProductFields]);

      console.log('Final Line Item Fields (unique):', uniqueLineItemFields);
      console.log('Final Product Fields (unique):', uniqueProductFields);
      console.log('Total Line Item Fields Count:', uniqueLineItemFields.length);
      console.log('Total Product Fields Count:', uniqueProductFields.length);

      setFields({
        lineItem: uniqueLineItemFields,
        product: uniqueProductFields
      });
    }
  }, [lineItemEntityDefQuery, productEntityDefQuery]);

  // Debug logging
  useEffect(() => {
    console.log('Current fields state:', fields);
    console.log('Total available fields:', getAllFields().length);
    console.log('Account names state:', accountNames.length, 'accounts');
    console.log('Product names state:', productNames.length, 'products');
  }, [fields, accountNames, productNames]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    if (showSuggestions) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSuggestions]);

  // Rule complexity calculation
  useEffect(() => {
    const calculateComplexity = (): void => {
      let complexity = 0;
      const operatorCount = (
        conditionsText.match(/&&|\|\||==|!=|>=|<=|>|<|contains|startsWith|endsWith|in|not in/g) || []
      ).length;
      complexity += operatorCount * 2;

      const parenCount = (conditionsText.match(/\(|\)/g) || []).length;
      complexity += parenCount;

      const actionCount = actionsText.split('\n').filter((line) => line.trim()).length;
      complexity += actionCount * 3;

      setRuleComplexity(Math.min(complexity, 100));
    };

    calculateComplexity();
  }, [conditionsText, actionsText]);

  // Operators configuration
  const operators: Operator[] = [
    { value: '==', description: 'Equals', example: 'product.Price == 100' },
    { value: '!=', description: 'Not equals', example: 'customer.type != "Guest"' },
    { value: '>', description: 'Greater than', example: 'lineItem.Quantity > 5' },
    { value: '<', description: 'Less than', example: 'lineItem.Discount < 20' },
    { value: '>=', description: 'Greater than or equal', example: 'order.value >= 1000' },
    { value: '<=', description: 'Less than or equal', example: 'lineItem.Tax <= 10' },
    { value: 'contains', description: 'Contains text', example: 'product.Name contains "Pro"' },
    { value: 'startsWith', description: 'Starts with text', example: 'product.Code startsWith "PROD"' },
    { value: 'endsWith', description: 'Ends with text', example: 'product.Name endsWith "License"' },
    { value: 'in', description: 'In list of values', example: 'customer.tier in ["Gold", "Platinum"]' },
    { value: 'not in', description: 'Not in list of values', example: 'product.Category not in ["Deprecated"]' }
  ];

  const conditionKeywords: string[] = ['&&', '||', '(', ')'];

  // Helper functions with proper typing
  const getAllFields = (): string[] => {
    const allFields: string[] = [...fields.product, ...fields.lineItem];
    console.log('getAllFields called, returning:', allFields.length, 'fields');
    console.log('Sample fields:', allFields.slice(0, 10));
    return allFields;
  };

  // Enhanced suggestion functions that include account names when typing quote.accountname
  const getConditionSuggestions = (currentWord?: string): string[] => {
    const allFields = getAllFields();

    // Filter fields based on Rule On selection
    let relevantFields = allFields;
    if (ruleOnValue === 'Product') {
      relevantFields = fields.product;
    } else if (ruleOnValue === 'Quote') {
      relevantFields = fields.lineItem;
    }

    let suggestions: string[] = [...relevantFields, ...operators.map((op: Operator) => op.value), ...conditionKeywords];

    // Add product names only if Rule On is Product or not specified
    if (ruleOnValue === 'Product' || !ruleOnValue) {
      suggestions = [...suggestions, ...productNames];
    }

    // Add account names only if Rule On is Quote and user is typing quote.accountname
    if (
      ruleOnValue === 'Quote' &&
      currentWord &&
      (currentWord.includes('quote.accountname') || currentWord === 'quote.accountname')
    ) {
      suggestions = [...suggestions, ...accountNames];
      console.log('Adding account names to suggestions for quote.accountname:', accountNames.length, 'accounts');
    }

    console.log('getConditionSuggestions returning:', suggestions.length, 'suggestions for Rule On:', ruleOnValue);
    return uniq(suggestions);
  };

  const getActionSuggestions = (currentWord?: string): string[] => {
    const allFields = getAllFields();

    // Filter fields based on Rule On selection
    let relevantFields = allFields;
    if (ruleOnValue === 'Product') {
      relevantFields = fields.product;
    } else if (ruleOnValue === 'Quote') {
      relevantFields = fields.lineItem;
    }

    let suggestions: string[] = [...relevantFields, ...operators.map((op: Operator) => op.value), ...conditionKeywords];

    // Add product names only if Rule On is Product or not specified
    if (ruleOnValue === 'Product' || !ruleOnValue) {
      suggestions = [...suggestions, ...productNames];
    }

    // Add account names only if Rule On is Quote and user is typing quote.accountname
    if (
      ruleOnValue === 'Quote' &&
      currentWord &&
      (currentWord.includes('quote.accountname') || currentWord === 'quote.accountname')
    ) {
      suggestions = [...suggestions, ...accountNames];
      console.log('Adding account names to suggestions for quote.accountname:', accountNames.length, 'accounts');
    }

    console.log('getActionSuggestions returning:', suggestions.length, 'suggestions for Rule On:', ruleOnValue);
    return uniq(suggestions);
  };

  const getWordAtCursor = (text: string, position: number): WordPosition => {
    const beforeCursor = text.substring(0, position);
    const afterCursor = text.substring(position);

    const beforeMatch = beforeCursor.match(/("(?:[^"\\]|\\.)*"|[a-zA-Z0-9._']+|==|!=|>=|<=|>|<|&&|\|\|)$/);
    const afterMatch = afterCursor.match(/^("(?:[^"\\]|\\.)*"|[a-zA-Z0-9._']+|==|!=|>=|<=|>|<|&&|\|\|)/);

    const start = beforeMatch ? position - beforeMatch[0].length : position;
    const end = afterMatch ? position + afterMatch[0].length : position;
    const word = text.substring(start, end).replace(/^"(.*)"$/, '$1');

    return { word, start, end };
  };

  // Enhanced filter function that better detects context for account suggestions
  const filterSuggestions = (
    input: string,
    suggestionList: string[],
    fullText?: string,
    cursorPos?: number
  ): string[] => {
    console.log(
      'filterSuggestions called with input:',
      input,
      'from',
      suggestionList.length,
      'suggestions',
      'Rule On:',
      ruleOnValue
    );

    // Check if we're in a context where account names should be suggested (only for Quote rules)
    const shouldShowAccountNames =
      ruleOnValue === 'Quote' &&
      fullText &&
      cursorPos !== undefined &&
      (fullText.includes('quote.accountname ==') ||
        fullText.includes('quote.accountname !=') ||
        fullText.includes('quote.accountname contains') ||
        fullText.includes('quote.accountname startsWith') ||
        fullText.includes('quote.accountname endsWith') ||
        fullText.includes('quote.accountname in') ||
        // Check if cursor is positioned after quote.accountname and an operator
        (() => {
          const beforeCursor = fullText.substring(0, cursorPos);
          return /quote\.accountname\s*(==|!=|contains|startsWith|endsWith|in)\s*["']?$/.test(beforeCursor);
        })());

    if (!input || input.trim() === '') {
      // If we should show account names and no input, prioritize them
      if (shouldShowAccountNames) {
        const result = [...accountNames.slice(0, 15), ...suggestionList.slice(0, 5)];
        console.log('No input but in account context, prioritizing account names:', result.length);
        return result;
      }
      const result = suggestionList.slice(0, 20);
      console.log('No input, returning first 20 suggestions:', result.length);
      return result;
    }

    const lowercaseInput = input.toLowerCase().trim();

    // If we're in account name context, prioritize account names in filtering
    let prioritizedSuggestions = suggestionList;
    if (shouldShowAccountNames) {
      // Move account names to the front
      const accounts = accountNames.filter((name) => name.toLowerCase().includes(lowercaseInput));
      const others = suggestionList.filter(
        (suggestion) => !accountNames.includes(suggestion) && suggestion.toLowerCase().includes(lowercaseInput)
      );
      prioritizedSuggestions = [...accounts, ...others];
    } else {
      prioritizedSuggestions = suggestionList.filter((suggestion: string) => {
        if (!suggestion || typeof suggestion !== 'string') return false;
        const cleanSuggestion = suggestion.replace(/^"(.*)"$/, '$1');
        return cleanSuggestion.toLowerCase().includes(lowercaseInput);
      });
    }

    const filtered = prioritizedSuggestions
      .sort((a: string, b: string) => {
        const aStartsWith = a.toLowerCase().startsWith(lowercaseInput);
        const bStartsWith = b.toLowerCase().startsWith(lowercaseInput);
        if (aStartsWith && !bStartsWith) return -1;
        if (!aStartsWith && bStartsWith) return 1;
        return a.localeCompare(b);
      })
      .slice(0, 15);

    console.log(
      'Filtered suggestions:',
      filtered.length,
      'results for input:',
      input,
      'shouldShowAccountNames:',
      shouldShowAccountNames
    );
    return filtered;
  };

  // Event handlers
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>, type: 'conditions' | 'actions'): void => {
    const value = e.target.value;
    const position = e.target.selectionStart || 0;

    setActiveTextarea(type);
    setCursorPosition(position);

    if (type === 'conditions') {
      setConditionsText(value);
    } else {
      setActionsText(value);
    }

    const { word } = getWordAtCursor(value, position);
    const suggestionList = type === 'conditions' ? getConditionSuggestions(word) : getActionSuggestions(word);
    const filteredSuggestions = filterSuggestions(word, suggestionList, value, position);

    console.log('handleTextChange - word:', word, 'filtered suggestions count:', filteredSuggestions.length);

    setSuggestions(filteredSuggestions);
    setShowSuggestions(filteredSuggestions.length > 0 && word.length >= 1);
    setSelectedSuggestion(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement | HTMLTextAreaElement>): void => {
    if (!showSuggestions) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedSuggestion((prev: number) => {
          const next = prev < suggestions.length - 1 ? prev + 1 : 0;
          requestAnimationFrame(() => {
            const selectedEl = document.querySelector(`[data-suggestion-index="${next}"]`) as HTMLElement;
            if (selectedEl) {
              selectedEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
          });
          return next;
        });
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedSuggestion((prev: number) => {
          const next = prev > 0 ? prev - 1 : suggestions.length - 1;
          requestAnimationFrame(() => {
            const selectedEl = document.querySelector(`[data-suggestion-index="${next}"]`) as HTMLElement;
            if (selectedEl) {
              selectedEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
          });
          return next;
        });
        break;
      case 'Tab':
      case 'Enter':
        e.preventDefault();
        if (suggestions[selectedSuggestion]) {
          insertSuggestion(suggestions[selectedSuggestion]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        break;
    }
  };

  const insertSuggestion = (suggestion: string): void => {
    const currentText = activeTextarea === 'conditions' ? conditionsText : actionsText;
    const { word, start, end } = getWordAtCursor(currentText, cursorPosition);

    // If the suggestion is an account name and it contains spaces, wrap it in quotes
    let finalSuggestion = suggestion;
    if (accountNames.includes(suggestion) && suggestion.includes(' ') && !suggestion.startsWith('"')) {
      finalSuggestion = `"${suggestion}"`;
    }

    const newText = currentText.substring(0, start) + finalSuggestion + currentText.substring(end);
    const newPosition = start + finalSuggestion.length;

    if (activeTextarea === 'conditions') {
      setConditionsText(newText);
    } else {
      setActionsText(newText);
    }

    setShowSuggestions(false);

    setTimeout(() => {
      const ref = activeTextarea === 'conditions' ? conditionsRef : actionsRef;
      if (ref.current && ref.current.resizableTextArea) {
        const textarea = ref.current.resizableTextArea.textArea;
        textarea.focus();
        textarea.setSelectionRange(newPosition, newPosition);
      } else if (ref.current && ref.current.focus) {
        ref.current.focus();
      }
    }, 0);
  };

  const handleSuggestionClick = (suggestion: string): void => {
    insertSuggestion(suggestion);
  };

  const validateRule = async (): Promise<ValidationResult> => {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!conditionsText.trim()) {
      errors.push('Conditions are required');
    } else {
      const openParens = (conditionsText.match(/\(/g) || []).length;
      const closeParens = (conditionsText.match(/\)/g) || []).length;
      if (openParens !== closeParens) {
        errors.push('Unbalanced parentheses in conditions');
      }

      const fieldPattern = /(product|lineItem)\.\w+/g;
      const fieldMatches = conditionsText.match(fieldPattern) || [];
      const validFields = getAllFields();
      fieldMatches.forEach((field: string) => {
        if (!validFields.includes(field)) {
          warnings.push(`Unknown field: ${field}`);
        }
      });

      const hasOperators = operators.some((op: Operator) => conditionsText.includes(op.value));
      if (!hasOperators && conditionsText.trim()) {
        warnings.push('No comparison operators found in conditions');
      }
    }

    return { isValid: errors.length === 0, errors, warnings };
  };

  const handleValidate = async (): Promise<void> => {
    setIsValidating(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    const result = await validateRule();
    setValidationResult(result);
    setIsValidating(false);

    if (result.isValid) {
      notification.success({
        message: 'Validation Successful',
        description: 'Your rule syntax is valid!',
        icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />
      });
    } else {
      notification.error({
        message: 'Validation Failed',
        description: 'Please fix the errors in your rule',
        icon: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
      });
    }
  };

  // IMPROVEMENT 3: Enhanced submit handler with mandatory validation
  const handleSubmit = async (values: any): Promise<void> => {
    // Validate that conditions are provided
    if (!conditionsText.trim()) {
      notification.error({
        message: 'Validation Failed',
        description: 'Conditions are mandatory. Please provide rule conditions.',
        icon: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
      });
      return;
    }

    // Validate that actions are provided
    if (!values.actions || values.actions.length === 0) {
      notification.error({
        message: 'Validation Failed',
        description: 'Actions are mandatory. Please add at least one action.',
        icon: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
      });
      return;
    }

    // Validate that each action has required fields
    const invalidActions = values.actions.filter(
      (action: any) =>
        !action.productid ||
        !action.field ||
        !action.operator ||
        action.value === undefined ||
        action.value === null ||
        action.value === ''
    );

    if (invalidActions.length > 0) {
      notification.error({
        message: 'Validation Failed',
        description: 'All actions must have Product, Field, Operator, and Value filled.',
        icon: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
      });
      return;
    }

    const ruleOutput: RuleOutput = {
      name: values.name || 'Generated Rule',
      description: values.description || 'Generated Rule Description',
      ruleType: values.ruleType || 'Inclusion',
      sequence: values.sequence || 1,
      conditions: conditionsText.trim(),
      actions: values.actions
    };

    console.log('Rule Output:', JSON.stringify(ruleOutput, null, 2));

    try {
      const response: ApiResponse = await upsertProductRule({
        pathName: ApiPathNames.Setup.productRule,
        payload: { ...values, id: editedData?.id, conditions: conditionsText.trim() }
      });

      if (response?.data?.statusCode === 200) {
        afterSubmit?.();
        dispatchResponseMessage({
          entity: 'Product Rule',
          response,
          successMessage: 'Rule Submitted Successfully'
        });
      } else {
        dispatchResponseMessage({
          entity: 'Product Rule',
          response,
          errorMessage: 'Error while upserting the rule'
        });
      }
    } catch (error) {
      notification.error({
        message: 'Submission Failed',
        description: 'An error occurred while submitting the rule. Please try again.',
        icon: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
      });
      console.error('Rule submission error:', error);
    }
  };

  const insertConditionTemplate = (): void => {
    const template = `((quote.accountname == "Acme Corp" && quote.annualcontractvalue > 5000) || 
(quote.accountname == "TechCorp Inc" && quote.quantity > 10)) && 
(product.category != "Deprecated" || quote.priority == 1)`;
    setConditionsText(template);
  };

  const copyToClipboard = (text: string): void => {
    navigator.clipboard.writeText(text);
    notification.success({
      message: 'Copied to clipboard',
      duration: 2
    });
  };

  const getSuggestionPosition = (): { top: number; left: number } => {
    const activeRef = activeTextarea === 'conditions' ? conditionsRef : actionsRef;
    if (!activeRef.current) return { top: 0, left: 0 };

    let textarea: HTMLTextAreaElement | null = null;
    if (activeRef.current.resizableTextArea) {
      textarea = activeRef.current.resizableTextArea.textArea;
    } else {
      textarea = activeRef.current;
    }

    if (!textarea) return { top: 0, left: 0 };

    const rect = textarea.getBoundingClientRect();
    const currentText = activeTextarea === 'conditions' ? conditionsText : actionsText;
    const textBeforeCursor = currentText.substring(0, cursorPosition);
    const lines = textBeforeCursor.split('\n');
    const currentLine = lines.length - 1;
    const currentColumn = lines[lines.length - 1].length;

    const styles = window.getComputedStyle(textarea);
    const fontSize = parseInt(styles.fontSize);
    const lineHeight = parseInt(styles.lineHeight) || fontSize * 1.2;
    const charWidth = fontSize * 0.6;

    return {
      top: rect.top + window.scrollY + currentLine * lineHeight + lineHeight + 5,
      left: rect.left + window.scrollX + currentColumn * charWidth
    };
  };

  const getComplexityColor = (): string => {
    if (ruleComplexity < 30) return '#52c41a';
    if (ruleComplexity < 60) return '#faad14';
    return '#ff4d4f';
  };

  const getComplexityText = (): string => {
    if (ruleComplexity < 30) return 'Simple';
    if (ruleComplexity < 60) return 'Moderate';
    return 'Complex';
  };

  const position = getSuggestionPosition();

  return (
    <>
      {allProductsQuery.isLoading || productEntityDefQuery.isLoading || lineItemEntityDefQuery.isLoading ? (
        <Loading />
      ) : (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
          <div className="max-w-7xl mx-auto p-6">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                <CodeOutlined className="mr-3 text-blue-600" />
                QWorks Rule Builder
              </h1>
            </div>

            {/* Main Form Card */}
            <Card
              className="mb-6 shadow-lg border-0 rounded-xl overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
              bodyStyle={{ background: 'white', margin: '2px', borderRadius: '10px' }}
            >
              <div className="p-6">
                <Form
                  form={form}
                  onFinish={handleSubmit}
                  layout="vertical"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      e.preventDefault();
                      form.submit();
                    }
                  }}
                >
                  {/* Rule Metadata */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <GenericFormItem
                      field={{
                        label: 'Rule Name',
                        name: 'name',
                        type: FieldDataTypes.input,
                        isEditable: true,
                        isViewable: true,
                        span: 8
                      }}
                    />
                    <GenericFormItem
                      field={{
                        label: 'Rule Type',
                        name: 'ruleType',
                        type: FieldDataTypes.picklist,
                        isEditable: true,
                        isViewable: true,
                        span: 8,
                        options: [
                          { label: 'Inclusion', value: 'Inclusion' },
                          { label: 'Exclusion', value: 'Exclusion' },
                          { label: 'Prompt Inclusion', value: 'Prompt Inclusion' },
                          { label: 'Prompt Exclusion', value: 'Prompt Exclusion' }
                        ]
                      }}
                    />
                    <GenericFormItem
                      field={{
                        label: 'Rule On',
                        name: 'ruleOn',
                        type: FieldDataTypes.picklist,
                        isEditable: true,
                        isViewable: true,
                        span: 8,
                        options: [
                          { label: 'Product', value: 'Product' },
                          { label: 'Quote', value: 'Quote' }
                        ]
                      }}
                    />
                    <GenericFormItem
                      field={{
                        label: 'Description',
                        name: 'description',
                        type: FieldDataTypes.input,
                        isEditable: true,
                        isViewable: true,
                        span: 8
                      }}
                    />
                  </div>

                  {/* Conditions Section */}
                  <>
                    <Divider className="my-8">
                      <span className="text-lg font-semibold text-gray-700">Rule Definition</span>
                    </Divider>
                    <Card
                      title={
                        <div className="flex justify-between items-center">
                          <span className="flex items-center text-lg font-semibold">
                            <CheckCircleOutlined className="mr-2 text-green-600" />
                            Conditions *
                          </span>
                          <Space>
                            <Tooltip title="Copy conditions">
                              <Button
                                size="small"
                                icon={<CopyOutlined />}
                                onClick={() => copyToClipboard(conditionsText)}
                                disabled={!conditionsText}
                              />
                            </Tooltip>
                            <Button
                              size="small"
                              onClick={insertConditionTemplate}
                              className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                            >
                              <BulbOutlined className="mr-1" />
                              Insert Template
                            </Button>
                          </Space>
                        </div>
                      }
                      className="mb-6 shadow-md rounded-lg border-l-4 border-l-green-500"
                      headStyle={{ background: 'linear-gradient(90deg, #f0f9ff 0%, #e0f2fe 100%)' }}
                    >
                      <div className="relative">
                        <TextArea
                          ref={conditionsRef}
                          value={conditionsText}
                          onChange={(e) => handleTextChange(e, 'conditions')}
                          onKeyDown={handleKeyDown}
                          onSelect={(e) => {
                            const target = e.target as HTMLTextAreaElement;
                            setCursorPosition(target.selectionStart || 0);
                            setActiveTextarea('conditions');
                          }}
                          placeholder="Enter conditions (e.g., quote.accountname == 'Acme Corp' && quote.annualcontractvalue > 5000)"
                          rows={6}
                          className="font-mono text-sm rounded-lg border-2 border-gray-200 focus:border-green-500 transition-colors"
                          onFocus={() => setActiveTextarea('conditions')}
                          onBlur={() => {
                            setTimeout(() => setShowSuggestions(false), 150);
                          }}
                        />
                        {!conditionsText.trim() && (
                          <div className="absolute top-2 right-2">
                            <Tag color="red" className="text-xs">
                              Required
                            </Tag>
                          </div>
                        )}
                      </div>
                      <div className="mt-3 flex items-center text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                        <InfoCircleOutlined className="mr-2 text-blue-600" />
                        <span>
                          Use <code className="bg-white px-2 py-1 rounded">&&</code> for AND,{' '}
                          <code className="bg-white px-2 py-1 rounded">||</code> for OR,{' '}
                          <code className="bg-white px-2 py-1 rounded">()</code> for grouping.
                          {ruleOnValue === 'Quote' && (
                            <>
                              {' '}
                              Type <code className="bg-white px-2 py-1 rounded">quote.accountname ==</code> to see
                              account suggestions!
                            </>
                          )}
                          {ruleOnValue === 'Product' && <> Suggestions will show product-related fields and names.</>}
                          {!ruleOnValue && <> Select Rule On to see relevant field suggestions.</>}
                        </span>
                      </div>
                    </Card>
                  </>

                  <Divider className="my-8">
                    <span className="text-lg font-semibold text-gray-700">Rule Actions *</span>
                  </Divider>
                  <Form.List name="actions">
                    {(fields, { add, remove }) => {
                      return (
                        <>
                          {map(fields, (field, index) => (
                            <div className="mb-4" key={field.key}>
                              <Flex className="items-center gap-4 rounded p-4 border border-solid border-neutral-200">
                                <div className="flex-1">
                                  <FormItemsRenderer
                                    fields={[
                                      {
                                        label: 'Product *',
                                        name: [field.name, 'productid'],
                                        type: FieldDataTypes.picklist,
                                        isEditable: true,
                                        isViewable: true,
                                        optionsKeyField: 'id',
                                        optionsNameField: 'name',
                                        options: allProductOptions,
                                        span: 6,
                                        rules: [{ required: true, message: 'Product is required' }]
                                      },
                                      {
                                        label: 'Field *',
                                        name: [field.name, 'field'],
                                        type: FieldDataTypes.picklist,
                                        isEditable: true,
                                        isViewable: true,
                                        options: [{ label: 'Quantity', value: 'quantity' }],
                                        span: 6,
                                        rules: [{ required: true, message: 'Field is required' }]
                                      },
                                      {
                                        label: 'Operator *',
                                        name: [field.name, 'operator'],
                                        type: FieldDataTypes.picklist,
                                        isEditable: true,
                                        isViewable: true,
                                        options: [{ label: '=', value: '=' }],
                                        span: 6,
                                        rules: [{ required: true, message: 'Operator is required' }]
                                      },
                                      {
                                        label: 'Value *',
                                        name: [field.name, 'value'],
                                        type: FieldDataTypes.inputNumber,
                                        isEditable: true,
                                        isViewable: true,
                                        span: 6,
                                        rules: [{ required: true, message: 'Value is required' }]
                                      }
                                    ]}
                                  />
                                </div>
                                <Button icon={<DeleteOutlined />} onClick={() => remove(field.name)} type="text" />
                              </Flex>
                            </div>
                          ))}
                          <Button icon={<PlusCircleOutlined />} onClick={() => add()} className="w-full">
                            Add new action
                          </Button>
                          {(!fields || fields.length === 0) && (
                            <div className="mt-2 text-center">
                              <Tag color="red" className="text-xs">
                                At least one action is required
                              </Tag>
                            </div>
                          )}
                        </>
                      );
                    }}
                  </Form.List>

                  {/* Suggestions Dropdown */}
                  {showSuggestions && suggestions.length > 0 && (
                    <div
                      ref={suggestionsRef}
                      className="fixed z-50 bg-white border border-gray-300 rounded-lg shadow-xl max-h-48 overflow-y-auto"
                      style={{
                        top: `${position.top}px`,
                        left: `${position.left}px`,
                        minWidth: '300px',
                        maxWidth: '450px',
                        scrollBehavior: 'smooth'
                      }}
                      onKeyDown={handleKeyDown}
                    >
                      {suggestions.map((suggestion: string, index: number) => {
                        const isField = getAllFields().includes(suggestion);
                        const isOperator = operators.some((op: Operator) => op.value === suggestion);
                        const isConditionKeyword = conditionKeywords.includes(suggestion);
                        const isProductName = productNames.includes(suggestion);
                        const isAccountName = accountNames.includes(suggestion);

                        return (
                          <div
                            key={`suggestion-${index}-${suggestion}`}
                            data-suggestion-index={index}
                            ref={
                              index === selectedSuggestion
                                ? (el: HTMLDivElement | null) => {
                                    if (el) {
                                      el.scrollIntoView({
                                        block: 'nearest',
                                        behavior: 'smooth'
                                      });
                                    }
                                  }
                                : undefined
                            }
                            onClick={() => handleSuggestionClick(suggestion)}
                            className={`px-4 py-3 cursor-pointer text-sm hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors ${
                              index === selectedSuggestion
                                ? 'bg-blue-100 text-blue-800 border-l-4 border-l-blue-500'
                                : 'text-gray-700'
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <span className="font-mono text-sm">{suggestion}</span>
                              <div className="flex gap-1">
                                {isField && (
                                  <Tag color="blue" className="text-xs">
                                    Field
                                  </Tag>
                                )}
                                {isOperator && (
                                  <Tag color="purple" className="text-xs">
                                    Operator
                                  </Tag>
                                )}
                                {isConditionKeyword && (
                                  <Tag color="green" className="text-xs">
                                    Logic
                                  </Tag>
                                )}
                                {isProductName && (
                                  <Tag color="cyan" className="text-xs">
                                    Product
                                  </Tag>
                                )}
                                {isAccountName && (
                                  <Tag color="orange" className="text-xs">
                                    Account
                                  </Tag>
                                )}
                              </div>
                            </div>
                            {isOperator && (
                              <div className="text-xs text-gray-500 mt-1">
                                {operators.find((op: Operator) => op.value === suggestion)?.description}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Validation Results */}
                  {(!validationResult.isValid || validationResult.warnings.length > 0) && (
                    <Card title="Validation Results" className="mb-6 shadow-md rounded-lg">
                      {validationResult.errors.length > 0 && (
                        <Alert
                          message="Errors Found"
                          description={
                            <ul className="mt-2">
                              {validationResult.errors.map((error, index) => (
                                <li key={index} className="flex items-center mb-1">
                                  <CloseCircleOutlined className="text-red-500 mr-2" />
                                  {error}
                                </li>
                              ))}
                            </ul>
                          }
                          type="error"
                          className="mb-3 rounded-lg"
                        />
                      )}
                      {validationResult.warnings.length > 0 && (
                        <Alert
                          message="Warnings"
                          description={
                            <ul className="mt-2">
                              {validationResult.warnings.map((warning, index) => (
                                <li key={index} className="flex items-center mb-1">
                                  <InfoCircleOutlined className="text-yellow-500 mr-2" />
                                  {warning}
                                </li>
                              ))}
                            </ul>
                          }
                          type="warning"
                          className="rounded-lg"
                        />
                      )}
                    </Card>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 justify-end mt-6">
                    <Button
                      onClick={handleValidate}
                      icon={<CheckCircleOutlined />}
                      loading={isValidating}
                      className="h-10 px-6 rounded-lg border-2 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-400 transition-all hidden"
                    >
                      {isValidating ? 'Validating...' : 'Validate Rule'}
                    </Button>
                    <Button
                      onClick={() => setShowPreview(!showPreview)}
                      icon={<CodeOutlined />}
                      className="h-10 px-6 rounded-lg border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all hidden"
                    >
                      {showPreview ? 'Hide Preview' : 'Preview JSON'}
                    </Button>
                    <Button
                      type="primary"
                      htmlType="submit"
                      icon={<SaveOutlined />}
                      className="h-10 px-6 rounded-lg from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 shadow-lg transition-all"
                    >
                      Submit Rule
                    </Button>
                  </div>
                </Form>
              </div>
            </Card>

            {/* JSON Preview */}
            {showPreview && (
              <Card
                title={
                  <div className="flex items-center">
                    <CodeOutlined className="mr-2 text-purple-600" />
                    <span>JSON Preview</span>
                  </div>
                }
                className="mb-6 shadow-md rounded-lg"
                extra={
                  <Button
                    size="small"
                    icon={<CopyOutlined />}
                    onClick={() => {
                      const preview = {
                        name: form.getFieldValue('name') || 'Generated Rule',
                        description: form.getFieldValue('description') || 'Generated Rule Description',
                        conditions: conditionsText.trim(),
                        complexity: getComplexityText()
                      };
                      copyToClipboard(JSON.stringify(preview, null, 2));
                    }}
                  >
                    Copy JSON
                  </Button>
                }
              >
                <pre className="bg-gray-50 p-4 rounded-lg text-sm overflow-x-auto border-2 border-gray-200">
                  {JSON.stringify(
                    {
                      name: form.getFieldValue('name') || 'Generated Rule',
                      description: form.getFieldValue('description') || 'Generated Rule Description',
                      conditions: conditionsText.trim(),
                      complexity: getComplexityText()
                    },
                    null,
                    2
                  )}
                </pre>
              </Card>
            )}

            {/* Reference Documentation */}
            <Collapse className="shadow-md rounded-lg border-0 overflow-hidden">
              <Panel
                header={
                  <div className="flex items-center text-lg font-semibold">
                    <BulbOutlined className="mr-2 text-yellow-600" />
                    Smart Reference Guide
                  </div>
                }
                key="1"
                className="bg-gradient-to-r from-yellow-50 to-orange-50"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Available Fields */}
                  <Card title="Available Fields" size="small" className="shadow-sm rounded-lg">
                    <div className="space-y-4 text-sm">
                      {(!ruleOnValue || ruleOnValue === 'Product') && (
                        <div>
                          <Tag color="blue" className="mb-2">
                            Product Fields ({fields.product.length})
                          </Tag>
                          <div className="max-h-32 overflow-y-auto">
                            {fields.product.slice(0, 10).map((field: string, idx: number) => (
                              <div key={`${field}-${idx}`} className="mb-2 p-2 bg-blue-50 rounded">
                                <div className="font-mono text-xs font-semibold">{field}</div>
                              </div>
                            ))}
                            {fields.product.length > 10 && (
                              <div className="text-xs text-gray-500 italic">
                                ... and {fields.product.length - 10} more fields
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      {(!ruleOnValue || ruleOnValue === 'Quote') && (
                        <div>
                          <Tag color="green" className="mb-2">
                            Quote Fields ({fields.lineItem.length})
                          </Tag>
                          <div className="max-h-32 overflow-y-auto">
                            {fields.lineItem.slice(0, 10).map((field: string, idx: number) => (
                              <div key={`${field}-${idx}`} className="mb-2 p-2 bg-green-50 rounded">
                                <div className="font-mono text-xs font-semibold">{field}</div>
                              </div>
                            ))}
                            {fields.lineItem.length > 10 && (
                              <div className="text-xs text-gray-500 italic">
                                ... and {fields.lineItem.length - 10} more fields
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      {ruleOnValue && (
                        <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded">
                          💡 Showing fields for: <strong>{ruleOnValue}</strong> rules
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Account Names - Only show for Quote rules */}
                  {ruleOnValue === 'Quote' && (
                    <Card title="Account Names" size="small" className="shadow-sm rounded-lg">
                      <div className="space-y-2 text-sm">
                        <Tag color="orange" className="mb-2">
                          Available Accounts ({accountNames.length})
                        </Tag>
                        <div className="max-h-32 overflow-y-auto">
                          {accountNames.slice(0, 8).map((account: string, idx: number) => (
                            <div key={`${account}-${idx}`} className="mb-2 p-2 bg-orange-50 rounded">
                              <div className="font-mono text-xs font-semibold">{account}</div>
                            </div>
                          ))}
                          {accountNames.length > 8 && (
                            <div className="text-xs text-gray-500 italic">
                              ... and {accountNames.length - 8} more accounts
                            </div>
                          )}
                        </div>
                        <div className="text-xs text-gray-600 bg-orange-50 p-2 rounded">
                          💡 Type &quot;quote.accountname ==`&quot;` to see account suggestions
                        </div>
                      </div>
                    </Card>
                  )}

                  {/* Operators */}
                  <Card title="Operators" size="small" className="shadow-sm rounded-lg">
                    <div className="space-y-2 text-sm">
                      {operators.slice(0, 8).map((op: Operator) => (
                        <div
                          key={op.value}
                          className="p-2 border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <Tag className="font-mono">{op.value}</Tag>
                            <span className="text-xs text-gray-600">{op.description}</span>
                          </div>
                          {op.example && (
                            <div className="text-xs text-gray-500 font-mono bg-gray-100 p-1 rounded">{op.example}</div>
                          )}
                        </div>
                      ))}
                      {operators.length > 8 && (
                        <div className="text-xs text-gray-500 italic">
                          ... and {operators.length - 8} more operators
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Quick Tips */}
                  <Card title="Quick Tips" size="small" className="shadow-sm rounded-lg">
                    <div className="space-y-3 text-sm">
                      <div>
                        <div className="font-semibold mb-2 flex items-center">
                          <span className="text-blue-600 mr-1">⚡</span> Keyboard Shortcuts
                        </div>
                        <ul className="space-y-1 text-xs">
                          <li>
                            <kbd className="bg-white px-1 py-0.5 rounded border text-xs">Ctrl+Enter</kbd> Submit rule
                          </li>
                          <li>
                            <kbd className="bg-white px-1 py-0.5 rounded border text-xs">Tab/Enter</kbd> Accept
                            suggestion
                          </li>
                          <li>
                            <kbd className="bg-white px-1 py-0.5 rounded border text-xs">↑/↓</kbd> Navigate suggestions
                          </li>
                          <li>
                            <kbd className="bg-white px-1 py-0.5 rounded border text-xs">Esc</kbd> Close suggestions
                          </li>
                        </ul>
                      </div>
                      <div>
                        <div className="font-semibold mb-2 flex items-center">
                          <span className="text-green-600 mr-1">💡</span> Best Practices
                        </div>
                        <ul className="space-y-1 text-xs">
                          <li>• Start typing field names to see relevant options</li>
                          <li>• Use parentheses to group complex conditions</li>
                          <li>• Test with template examples first</li>
                          {ruleOnValue === 'Quote' && (
                            <li>• Type &quot;quote.accountname ==&quot; for account suggestions</li>
                          )}
                          {ruleOnValue === 'Product' && <li>• Product fields and names will be suggested</li>}
                          {!ruleOnValue && <li>• Select &quot;Rule On&quot; to get relevant suggestions</li>}
                        </ul>
                      </div>
                    </div>
                  </Card>
                </div>
              </Panel>
            </Collapse>
          </div>
        </div>
      )}
    </>
  );
};

export default CPQRuleBuilder;
