
"use client";
import { useState, useEffect, useRef } from "react";
import { Tooltip, TextInput, Label } from "flowbite-react";
import { HiSearch } from "react-icons/hi";

/**
 * A custom searchable select component for Flowbite React
 */
const SearchableSelect = ({
  id,
  name,
  value,
  onChange,
  required,
  icon: Icon,
  options,
  placeholder,
  label,
  labelValue,
  tooltipContent,
  className,
  disabled = false,
  ariaLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const selectRef = useRef(null);
  const searchInputRef = useRef(null);

  // Find the selected option based on value
  const selectedOption = options.find((option) => option.value === value);

  // Filter options based on search term
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    // Handle click outside to close dropdown
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    // Focus search input when dropdown opens
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Reset search term and highlighted index when dropdown closes
  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
      setHighlightedIndex(-1);
    }
  }, [isOpen]);

  const handleOptionClick = (optionValue) => {
    const event = {
      target: {
        name,
        value: optionValue,
      },
    };
    onChange(event);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setIsOpen(true);
        return;
      }
    }

    if (isOpen) {
      switch (e.key) {
        case "Escape":
          setIsOpen(false);
          break;
        case "ArrowDown":
          e.preventDefault();
          setHighlightedIndex((prevIndex) =>
            prevIndex < filteredOptions.length - 1 ? prevIndex + 1 : prevIndex
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setHighlightedIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : 0));
          break;
        case "Enter":
          e.preventDefault();
          if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
            handleOptionClick(filteredOptions[highlightedIndex].value);
          }
          break;
        default:
          break;
      }
    }
  };

  return (
    <div className="relative w-full">
      {labelValue && (
        <Label htmlFor={id} value={labelValue} className="text-gray-700 dark:text-gray-200 font-semibold" />
      )}
      <Tooltip content={tooltipContent}>
        <div
          ref={selectRef}
          className="relative w-full"
          onKeyDown={handleKeyDown}
          tabIndex={disabled ? -1 : 0}
        >
          {/* Select display/trigger */}
          <div
            className={`flex items-center w-full cursor-pointer bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg p-2.5 mt-2 ${className}`}
            onClick={() => !disabled && setIsOpen(!isOpen)}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-labelledby={id}
            role="combobox"
          >
            <span className="text-gray-500 dark:text-gray-400 mr-2">
              {Icon && <Icon className="w-5 h-5" />}
            </span>
            <span className="flex-grow truncate">
              {selectedOption ? selectedOption.label : placeholder || "Select an option"}
            </span>
            <svg
              className={`w-4 h-4 ml-2 transition-transform ${isOpen ? "rotate-180" : ""}`}
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          {/* Dropdown */}
          {isOpen && (
            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {/* Search input */}
              <div className="sticky top-0 bg-white dark:bg-gray-800 p-2 border-b border-gray-200 dark:border-gray-700">
                <TextInput
                  ref={searchInputRef}
                  id={`${id}-search`}
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  icon={HiSearch}
                  className="w-full"
                  autoComplete="off"
                />
              </div>

              {/* Options list */}
              <ul
                className="py-1"
                role="listbox"
                aria-labelledby={id}
                tabIndex={-1}
              >
                {filteredOptions.length > 0 ? (
                  filteredOptions.map((option, index) => (
                    <li
                      key={option.value}
                      className={`px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 ${
                        highlightedIndex === index
                          ? "bg-gray-100 dark:bg-gray-700"
                          : ""
                      } ${
                        option.value === value
                          ? "text-blue-600 dark:text-blue-500 font-medium"
                          : "text-gray-900 dark:text-white"
                      }`}
                      onClick={() => handleOptionClick(option.value)}
                      role="option"
                      aria-selected={option.value === value}
                      onMouseEnter={() => setHighlightedIndex(index)}
                    >
                      {option.label}
                    </li>
                  ))
                ) : (
                  <li className="px-4 py-2 text-gray-500 dark:text-gray-400">
                    No options found
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </Tooltip>
    </div>
  );
};

export default SearchableSelect;