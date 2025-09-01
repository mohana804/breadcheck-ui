const CustomTooltip = (props: any) => {
  return (
    <>
      <div
        className="custom-tooltip"
        style={{
          backgroundColor: props.color || 'white',
          border: '1ps solid #fb8500',
          borderRadius: '7px',
          padding: '10px'
        }}
      >
        {props?.value}
      </div>
    </>
  );
};

export default CustomTooltip;
